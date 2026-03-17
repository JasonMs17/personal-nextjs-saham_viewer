import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { getBearerToken } from './lib/aws/ssm';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Debug endpoint untuk test SSM connection
app.get('/api/test-ssm', async (req, res) => {
  try {
    console.log('🔍 Testing SSM connection...');
    console.log(`AWS_REGION: ${process.env.AWS_REGION}`);
    console.log(`AWS_ACCESS_KEY_ID: ${process.env.AWS_ACCESS_KEY_ID ? '***' : 'NOT SET'}`);
    console.log(`AWS_SECRET_ACCESS_KEY: ${process.env.AWS_SECRET_ACCESS_KEY ? '***' : 'NOT SET'}`);
    
    const token = await getBearerToken();
    
    if (!token) {
      return res.status(500).json({ 
        success: false,
        error: 'Token is empty',
        credentials: {
          region: process.env.AWS_REGION || 'NOT SET',
          accessKey: process.env.AWS_ACCESS_KEY_ID ? '***' : 'NOT SET',
          secretKey: process.env.AWS_SECRET_ACCESS_KEY ? '***' : 'NOT SET',
        }
      });
    }
    
    console.log('✅ SSM token fetched successfully!');
    res.json({ 
      success: true, 
      message: 'SSM connection is working!',
      token: token.substring(0, 20) + '...',
      credentials: {
        region: process.env.AWS_REGION || 'NOT SET',
        accessKey: process.env.AWS_ACCESS_KEY_ID ? '***' : 'NOT SET',
        secretKey: process.env.AWS_SECRET_ACCESS_KEY ? '***' : 'NOT SET',
      }
    });
  } catch (error) {
    console.error('❌ SSM Error:', error);
    res.status(500).json({ 
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      credentials: {
        region: process.env.AWS_REGION || 'NOT SET',
        accessKey: process.env.AWS_ACCESS_KEY_ID ? '***' : 'NOT SET',
        secretKey: process.env.AWS_SECRET_ACCESS_KEY ? '***' : 'NOT SET',
      }
    });
  }
});

// Proxy untuk foreign investor data
app.get('/api/foreign', async (req, res) => {
  try {
    const { tradeDate } = req.query;
    const bearer = await getBearerToken();

    const url = `https://exodus.stockbit.com/order-trade/top-stock?end=${tradeDate}&start=${tradeDate}&investor_type=INVESTOR_TYPE_FOREIGN&market_type=MARKET_TYPE_ALL&value_type=VALUE_TYPE_TOTAL&page=1`;

    const resp = await fetch(url, {
      headers: {
        accept: 'application/json',
        authorization: bearer,
        'sb-platform': 'web',
        'sb-client': 'web',
      },
    });

    if (!resp.ok) {
      return res.status(resp.status).json({ error: 'Failed to fetch from Stockbit' });
    }

    const json = await resp.json();
    res.json(json);
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Unknown error' });
  }
});

// Proxy untuk historical data
app.get('/api/historical/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const { startDate, endDate } = req.query;
    const bearer = await getBearerToken();

    const url = `https://exodus.stockbit.com/company-price-feed/historical/summary/${symbol}?period=HS_PERIOD_DAILY&start_date=${startDate}&end_date=${endDate}&limit=50&page=1`;

    const resp = await fetch(url, {
      headers: {
        accept: 'application/json',
        authorization: bearer,
        'sb-platform': 'web',
        'sb-client': 'web',
      },
    });

    if (!resp.ok) {
      return res.status(resp.status).json({ error: 'Failed to fetch from Stockbit' });
    }

    const json = await resp.json();
    res.json(json);
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Unknown error' });
  }
});

// API endpoint untuk mengakses database stocks
app.get('/api/rekap', (req, res) => {
  try {
    const { stock } = req.query;
    
    if (!stock) {
      return res.json({ 
        message: 'Please provide stock query parameter',
        example: '/api/rekap?stock=AADI'
      });
    }

    const dbPath = path.join(__dirname, 'src', 'database', 'stocks.db');
    const db = new Database(dbPath, { readonly: true });

    const stockCode = String(stock).toUpperCase();

    // Get all tables first to find the right table
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all() as Array<{ name: string }>;

    // Try to find table with stock code
    let tableData: any[] = [];
    let foundTable: string | null = null;

    for (const table of tables) {
      try {
        // Check if this table has a 'code' or 'symbol' or 'stock_code' column
        const columns = db.prepare(`PRAGMA table_info(${table.name})`).all() as Array<{ name: string }>;
        const hasCodeColumn = columns.some(col => 
          col.name.toLowerCase() === 'code' || 
          col.name.toLowerCase() === 'symbol' || 
          col.name.toLowerCase() === 'stock_code'
        );
        const hasDateColumn = columns.some(col => col.name.toLowerCase() === 'date' || col.name.toLowerCase() === 'tanggal');

        if (hasCodeColumn && hasDateColumn) {
          // Try to query with code column
          const codeCol = columns.find(col => 
            col.name.toLowerCase() === 'code' || 
            col.name.toLowerCase() === 'symbol' || 
            col.name.toLowerCase() === 'stock_code'
          )?.name;
          if (codeCol) {
            const stmt = db.prepare(`SELECT * FROM ${table.name} WHERE UPPER(${codeCol}) = ? ORDER BY date DESC LIMIT 1000`);
            tableData = stmt.all(stockCode) as any[];
            
            if (tableData.length > 0) {
              foundTable = table.name;
              break;
            }
          }
        }
      } catch (err) {
        // Continue to next table
        continue;
      }
    }

    if (tableData.length === 0) {
      db.close();
      return res.json({ 
        data: [],
        message: `No data found for stock code: ${stockCode}`,
        tables: tables.map(t => t.name)
      });
    }

    // Calculate net_sell if foreign_sell and foreign_buy columns exist
    const processedData = tableData.map((row: any) => {
      const processed = { ...row };
      if (row.foreign_sell !== undefined && row.foreign_buy !== undefined) {
        processed.net_sell = (row.foreign_buy || 0) - (row.foreign_sell || 0);
      }
      return processed;
    });

    db.close();
    res.json({ 
      data: processedData,
      count: processedData.length,
      stock: stockCode,
      table: foundTable
    });
  } catch (err) {
    console.error('Database Error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Unknown error' });
  }
});

// API endpoint untuk rekap pergerakan harga berdasarkan sector
app.get('/api/sector-recap', (req, res) => {
  try {
    const dbPath = path.join(__dirname, 'src', 'database', 'stocks.db');
    const db = new Database(dbPath, { readonly: true });

    // Get the latest date from stock_daily
    const latestDateQuery = db.prepare(`
      SELECT MAX(date) as latest_date FROM stock_daily
    `).get() as { latest_date: string | null };

    if (!latestDateQuery?.latest_date) {
      db.close();
      return res.json({ 
        data: [],
        message: 'No data available in stock_daily'
      });
    }

    const latestDate = latestDateQuery.latest_date;

    // Query to get sector-wise average percentage change for latest date
    const query = `
      SELECT 
        s.sector,
        s.subsector,
        COUNT(DISTINCT sd.stock_code) as total_stocks,
        ROUND(AVG(sd.percentage), 2) as avg_percentage,
        ROUND(MIN(sd.percentage), 2) as min_percentage,
        ROUND(MAX(sd.percentage), 2) as max_percentage,
        COUNT(CASE WHEN sd.percentage > 0 THEN 1 END) as stocks_up,
        COUNT(CASE WHEN sd.percentage < 0 THEN 1 END) as stocks_down,
        COUNT(CASE WHEN sd.percentage = 0 THEN 1 END) as stocks_flat
      FROM stock_daily sd
      LEFT JOIN stocks s ON sd.stock_code = s.stock_code
      WHERE sd.date = ?
      GROUP BY s.sector, s.subsector
      ORDER BY ABS(AVG(sd.percentage)) DESC
    `;

    const sectorData = db.prepare(query).all(latestDate) as any[];

    db.close();
    res.json({ 
      data: sectorData,
      date: latestDate,
      count: sectorData.length
    });
  } catch (err) {
    console.error('Database Error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Unknown error' });
  }
});

// API endpoint untuk rekap per sektor dengan detail stock
app.get('/api/sector-detail', (req, res) => {
  try {
    const { sector } = req.query;
    
    if (!sector) {
      return res.json({ 
        message: 'Please provide sector query parameter',
        example: '/api/sector-detail?sector=Banking'
      });
    }

    const dbPath = path.join(__dirname, 'src', 'database', 'stocks.db');
    const db = new Database(dbPath, { readonly: true });

    // Get the latest date from stock_daily
    const latestDateQuery = db.prepare(`
      SELECT MAX(date) as latest_date FROM stock_daily
    `).get() as { latest_date: string | null };

    if (!latestDateQuery?.latest_date) {
      db.close();
      return res.json({ 
        data: [],
        message: 'No data available in stock_daily'
      });
    }

    const latestDate = latestDateQuery.latest_date;

    // Query to get stocks in a specific sector for latest date
    const query = `
      SELECT 
        sd.stock_code,
        s.sector,
        s.subsector,
        s.industry,
        s.subindustry,
        sd.percentage,
        sd.date,
        sd.close,
        sd.high,
        sd.low,
        sd.volume
      FROM stock_daily sd
      LEFT JOIN stocks s ON sd.stock_code = s.stock_code
      WHERE sd.date = ? AND s.sector = ?
      ORDER BY sd.percentage DESC
    `;

    const stockData = db.prepare(query).all(latestDate, sector) as any[];

    if (stockData.length === 0) {
      db.close();
      return res.json({ 
        data: [],
        message: `No data found for sector: ${sector}`,
        date: latestDate
      });
    }

    // Calculate sector statistics
    const avgPercentage = (stockData.reduce((sum, stock) => sum + (stock.percentage || 0), 0) / stockData.length).toFixed(2);
    const stocksUp = stockData.filter(s => (s.percentage || 0) > 0).length;
    const stocksDown = stockData.filter(s => (s.percentage || 0) < 0).length;

    db.close();
    res.json({ 
      data: stockData,
      statistics: {
        sector: sector,
        date: latestDate,
        total_stocks: stockData.length,
        avg_percentage: parseFloat(avgPercentage),
        stocks_up: stocksUp,
        stocks_down: stocksDown
      }
    });
  } catch (err) {
    console.error('Database Error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Unknown error' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Proxy server running on http://localhost:${PORT}`);
  console.log(`✨ Using AWS SSM Parameter Store for bearer token`);
  console.log(`📍 AWS Region: ${process.env.AWS_REGION || 'NOT SET'}`);
  console.log(`🧪 Test SSM: http://localhost:${PORT}/api/test-ssm`);
  console.log(`📊 Sector Recap: http://localhost:${PORT}/api/sector-recap`);
  console.log(`📈 Sector Detail: http://localhost:${PORT}/api/sector-detail?sector=Banking`);
});
