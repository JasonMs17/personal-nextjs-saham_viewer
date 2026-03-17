import { useState, useEffect, Fragment } from 'react';
import { ChevronLeft, Database, Search } from 'lucide-react';
import {
  ComposedChart,
  LineChart,
  Line,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface StockData {
  [key: string]: any;
}

interface SectorRecap {
  sector: string | null;
  subsector: string | null;
  total_stocks: number;
  avg_percentage: number;
  min_percentage: number;
  max_percentage: number;
  stocks_up: number;
  stocks_down: number;
  stocks_flat: number;
}

interface SectorDetailStock {
  stock_code: string;
  sector: string | null;
  subsector: string | null;
  industry?: string | null;
  subindustry?: string | null;
  percentage: number;
  date: string;
  price?: number;
  high?: number;
  low?: number;
  volume?: number;
}

interface SectorDetailStats {
  sector: string;
  date: string;
  total_stocks: number;
  avg_percentage: number;
  stocks_up: number;
  stocks_down: number;
}

interface RekapPageProps {
  onNavigateToDashboard: () => void;
}

export default function RekapPage({ onNavigateToDashboard }: RekapPageProps) {
  const [searchQuery, setSearchQuery] = useState('AADI');
  const [data, setData] = useState<StockData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [columns, setColumns] = useState<string[]>([]);
  const [sectorData, setSectorData] = useState<SectorRecap[]>([]);
  const [sectorDate, setSectorDate] = useState<string>('');
  const [sectorLoading, setSectorLoading] = useState(false);
  const [sectorError, setSectorError] = useState<string | null>(null);
  const [expandedSector, setExpandedSector] = useState<string | null>(null);
  const [sectorDetail, setSectorDetail] = useState<SectorDetailStock[]>([]);
  const [sectorDetailStats, setSectorDetailStats] = useState<SectorDetailStats | null>(null);
  const [sectorDetailLoading, setSectorDetailLoading] = useState(false);
  const [sectorDetailError, setSectorDetailError] = useState<string | null>(null);

  const fetchStockData = async (stockCode: string) => {
    if (!stockCode.trim()) return;
    
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`http://localhost:3001/api/rekap?stock=${stockCode.toUpperCase()}`);
      if (!response.ok) throw new Error('Failed to fetch data');
      const result = await response.json();
      
      if (result.data && result.data.length > 0) {
        setData(result.data);
        // Extract columns from first row, but exclude net_sell since we'll display it separately
        const cols = Object.keys(result.data[0]).filter(col => 
          col !== 'id' && col !== 'net_sell'
        );
        setColumns(cols);
      } else {
        setData([]);
        setColumns([]);
        setError(`No data found for ${stockCode}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setData([]);
      setColumns([]);
      console.error('Error fetching stock data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSectorRecap = async () => {
    try {
      setSectorLoading(true);
      setSectorError(null);
      const response = await fetch('http://localhost:3001/api/sector-recap');
      if (!response.ok) throw new Error('Failed to fetch sector recap');
      const result = await response.json();

      setSectorData(result.data || []);
      setSectorDate(result.date || '');
      setExpandedSector(null);
      setSectorDetail([]);
      setSectorDetailStats(null);
      setSectorDetailError(null);
    } catch (err) {
      setSectorError(err instanceof Error ? err.message : 'Unknown error');
      setSectorData([]);
    } finally {
      setSectorLoading(false);
    }
  };

  const fetchSectorDetail = async (sectorName: string) => {
    try {
      setSectorDetailLoading(true);
      setSectorDetailError(null);
      const response = await fetch(`http://localhost:3001/api/sector-detail?sector=${encodeURIComponent(sectorName)}`);
      if (!response.ok) throw new Error('Failed to fetch sector detail');
      const result = await response.json();

      setSectorDetail(result.data || []);
      setSectorDetailStats(result.statistics || null);
    } catch (err) {
      setSectorDetailError(err instanceof Error ? err.message : 'Unknown error');
      setSectorDetail([]);
      setSectorDetailStats(null);
    } finally {
      setSectorDetailLoading(false);
    }
  };

  useEffect(() => {
    fetchStockData(searchQuery);
    fetchSectorRecap();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStockData(searchQuery);
  };

  // Prepare chart data - reverse to show oldest first
  const chartData = [...data].reverse();

  // Check which columns exist for charting
  const hasPrice = columns.some(col => {
    const normalized = col.toLowerCase();
    return (normalized.includes('close') || normalized.includes('price')) && !normalized.includes('change');
  });
  const hasVolume = columns.some(col => col.toLowerCase().includes('volume'));
  const hasValue = columns.some(col => col.toLowerCase().includes('value'));
  const hasFrequency = columns.some(col => col.toLowerCase().includes('frequency'));
  const hasNetSell = data.length > 0 && data[0].net_sell !== undefined;

  const priceColumns = columns.filter((col) => {
    const normalized = col.toLowerCase();
    return (normalized.includes('close') || normalized.includes('price')) && !normalized.includes('change');
  });

  const volumeColumns = columns.filter((col) => col.toLowerCase().includes('volume'));
  const valueColumns = columns.filter((col) => col.toLowerCase().includes('value'));
  const hasCombinedChart = priceColumns.length > 0 && (volumeColumns.length > 0 || valueColumns.length > 0);

  const getVolumeColor = (columnName: string) => {
    const normalized = columnName.toLowerCase();
    if (normalized.includes('offer')) return '#f59e0b';
    if (normalized.includes('bid')) return '#3b82f6';
    return '#10b981';
  };

  const getPriceColor = (columnName: string) => {
    const normalized = columnName.toLowerCase();
    if (normalized.includes('open')) return '#f59e0b';
    if (normalized.includes('close')) return '#22c55e';
    if (normalized.includes('high')) return '#ef4444';
    if (normalized.includes('low')) return '#3b82f6';
    return '#a78bfa';
  };

  const getValueColor = (columnName: string) => {
    const normalized = columnName.toLowerCase();
    if (normalized.includes('offer')) return '#fb7185';
    if (normalized.includes('bid')) return '#60a5fa';
    return '#facc15';
  };

  const getPercentageColor = (value: number) => {
    if (value > 0) return 'text-green-400';
    if (value < 0) return 'text-red-400';
    return 'text-slate-300';
  };

  const formatNumber = (val: number | undefined) => {
    if (val === undefined || val === null) return '-';
    return Number(val).toLocaleString('id-ID');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Header */}
      <div className="bg-slate-800 border-b border-slate-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onNavigateToDashboard}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
              title="Back to Dashboard"
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </button>
            <div className="flex items-center gap-2">
              <Database className="w-6 h-6 text-blue-400" />
              <h1 className="text-2xl font-bold text-white">Stock Data</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Sector Recap */}
        <div className="bg-slate-700 rounded-lg border border-slate-600 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-white">Sector Recap (Last Day)</h2>
              {sectorDate && <p className="text-slate-400 text-sm">Date: {sectorDate}</p>}
            </div>
            <button
              onClick={fetchSectorRecap}
              disabled={sectorLoading}
              className="px-4 py-2 bg-slate-600 hover:bg-slate-500 disabled:bg-slate-500 text-white rounded-lg text-sm"
            >
              {sectorLoading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {sectorError && (
            <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-3 mb-4 text-red-300">
              {sectorError}
            </div>
          )}

          {!sectorLoading && sectorData.length === 0 && !sectorError && (
            <p className="text-slate-300">Tidak ada data sector recap.</p>
          )}

          {sectorData.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-800">
                  <tr className="border-b border-slate-600">
                    <th className="px-4 py-3 text-left text-slate-300">Sector</th>
                    <th className="px-4 py-3 text-left text-slate-300">Subsector</th>
                    <th className="px-4 py-3 text-left text-slate-300">Avg %</th>
                    <th className="px-4 py-3 text-left text-slate-300">Min %</th>
                    <th className="px-4 py-3 text-left text-slate-300">Max %</th>
                    <th className="px-4 py-3 text-left text-slate-300">Up</th>
                    <th className="px-4 py-3 text-left text-slate-300">Down</th>
                    <th className="px-4 py-3 text-left text-slate-300">Flat</th>
                    <th className="px-4 py-3 text-left text-slate-300">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {sectorData.map((row, idx) => {
                    const isExpanded = expandedSector === row.sector;
                    return (
                      <Fragment key={`${row.sector}-${row.subsector}-${idx}`}>
                        <tr
                          className="border-b border-slate-600 hover:bg-slate-600/60 cursor-pointer"
                          onClick={() => {
                            const sectorName = row.sector || '';
                            if (!sectorName) return;
                            if (expandedSector === sectorName) {
                              setExpandedSector(null);
                              setSectorDetail([]);
                              setSectorDetailStats(null);
                              setSectorDetailError(null);
                            } else {
                              setExpandedSector(sectorName);
                              fetchSectorDetail(sectorName);
                            }
                          }}
                        >
                          <td className="px-4 py-3 text-white whitespace-nowrap flex items-center gap-2">
                            <span className="inline-block w-2 h-2 rounded-full bg-blue-400" />
                            {row.sector || '-'}
                            <span className="text-slate-400 text-xs">{isExpanded ? '▲' : '▼'}</span>
                          </td>
                          <td className="px-4 py-3 text-slate-300 whitespace-nowrap">{row.subsector || '-'}</td>
                          <td className={`px-4 py-3 font-semibold whitespace-nowrap ${getPercentageColor(row.avg_percentage)}`}>
                            {row.avg_percentage?.toFixed(2)}%
                          </td>
                          <td className={`px-4 py-3 whitespace-nowrap ${getPercentageColor(row.min_percentage)}`}>
                            {row.min_percentage?.toFixed(2)}%
                          </td>
                          <td className={`px-4 py-3 whitespace-nowrap ${getPercentageColor(row.max_percentage)}`}>
                            {row.max_percentage?.toFixed(2)}%
                          </td>
                          <td className="px-4 py-3 text-green-400 whitespace-nowrap">{row.stocks_up}</td>
                          <td className="px-4 py-3 text-red-400 whitespace-nowrap">{row.stocks_down}</td>
                          <td className="px-4 py-3 text-slate-300 whitespace-nowrap">{row.stocks_flat}</td>
                          <td className="px-4 py-3 text-slate-300 whitespace-nowrap">{row.total_stocks}</td>
                        </tr>
                        {isExpanded && (
                          <tr className="border-b border-slate-600 bg-slate-800/60">
                            <td colSpan={9} className="px-4 py-3">
                              {sectorDetailLoading && (
                                <p className="text-slate-300">Loading detail...</p>
                              )}
                              {sectorDetailError && (
                                <p className="text-red-300">{sectorDetailError}</p>
                              )}
                              {!sectorDetailLoading && !sectorDetailError && sectorDetail.length === 0 && (
                                <p className="text-slate-300">Tidak ada data detail.</p>
                              )}
                              {!sectorDetailLoading && sectorDetail.length > 0 && (
                                <div className="space-y-3">
                                  {sectorDetailStats && (
                                    <div className="text-sm text-slate-300">
                                      <span className="mr-4">Date: {sectorDetailStats.date}</span>
                                      <span className="mr-4">Avg %: <span className={getPercentageColor(sectorDetailStats.avg_percentage)}>{sectorDetailStats.avg_percentage.toFixed(2)}%</span></span>
                                      <span className="mr-4">Up: <span className="text-green-400">{sectorDetailStats.stocks_up}</span></span>
                                      <span className="mr-4">Down: <span className="text-red-400">{sectorDetailStats.stocks_down}</span></span>
                                      <span>Total: {sectorDetailStats.total_stocks}</span>
                                    </div>
                                  )}
                                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                                    {sectorDetail.map((stock) => (
                                      <div key={stock.stock_code} className="p-3 rounded-lg border border-slate-600 bg-slate-900/40">
                                        <div className="flex items-center justify-between mb-2">
                                          <div>
                                            <p className="text-white font-semibold">{stock.stock_code}</p>
                                            <p className="text-xs text-slate-400">{stock.industry || '-'}</p>
                                          </div>
                                          <p className={`text-sm font-semibold ${getPercentageColor(stock.percentage)}`}>
                                            {stock.percentage?.toFixed(2)}%
                                          </p>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                                          <span>Price: {formatNumber(stock.price)}</span>
                                          <span>Vol: {formatNumber(stock.volume)}</span>
                                          <span>High: {formatNumber(stock.high)}</span>
                                          <span>Low: {formatNumber(stock.low)}</span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Search Section */}
        <form onSubmit={handleSearch} className="mb-6">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Enter stock code (e.g., AADI, BBCA, UNTR)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value.toUpperCase())}
                className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors font-medium"
            >
              {loading ? 'Loading...' : 'Search'}
            </button>
          </div>
        </form>

        {error && (
          <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4 mb-6">
            <p className="text-red-300">{error}</p>
          </div>
        )}

        {!loading && data.length === 0 && !error && (
          <div className="bg-slate-700 rounded-lg p-8 text-center opacity-60">
            <p className="text-slate-300">Search for a stock code to view data</p>
          </div>
        )}

        {/* Charts Section */}
        {data.length > 0 && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Combined Chart */}
            {hasCombinedChart && (
              <div className="col-span-1 lg:col-span-2 bg-slate-700 rounded-lg border border-slate-600 p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Gabungan: Price + Volume + Value</h2>
                <ResponsiveContainer width="100%" height={360}>
                  <ComposedChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis
                      dataKey="date"
                      stroke="#94a3b8"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis
                      yAxisId="price"
                      stroke="#22c55e"
                      tick={{ fontSize: 12 }}
                      width={50}
                    />
                    <YAxis
                      yAxisId="activity"
                      orientation="right"
                      stroke="#38bdf8"
                      tick={{ fontSize: 12 }}
                      width={64}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: '1px solid #475569',
                      }}
                      labelStyle={{ color: '#f1f5f9' }}
                    />
                    <Legend />

                    {volumeColumns.map((col) => (
                      <Bar
                        key={col}
                        yAxisId="activity"
                        dataKey={col}
                        fill={getVolumeColor(col)}
                        fillOpacity={0.45}
                        isAnimationActive={false}
                      />
                    ))}

                    {valueColumns.map((col) => (
                      <Line
                        key={col}
                        yAxisId="activity"
                        type="monotone"
                        dataKey={col}
                        stroke={getValueColor(col)}
                        strokeWidth={1.8}
                        dot={false}
                        isAnimationActive={false}
                      />
                    ))}

                    {priceColumns.map((col) => (
                      <Line
                        key={col}
                        yAxisId="price"
                        type="monotone"
                        dataKey={col}
                        stroke={getPriceColor(col)}
                        strokeWidth={2.2}
                        dot={false}
                        isAnimationActive={false}
                      />
                    ))}
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Price Chart */}
            {hasPrice && (
              <div className="bg-slate-700 rounded-lg border border-slate-600 p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Harga (Price)</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis
                      dataKey="date"
                      stroke="#94a3b8"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: '1px solid #475569',
                      }}
                      labelStyle={{ color: '#f1f5f9' }}
                    />
                    <Legend />
                    {columns.map((col) => {
                      const normalized = col.toLowerCase();
                      if (
                        (normalized.includes('close') || normalized.includes('price')) &&
                        !normalized.includes('change')
                      ) {
                        return (
                          <Line
                            key={col}
                            type="monotone"
                            dataKey={col}
                            stroke={getPriceColor(col)}
                            dot={false}
                            isAnimationActive={false}
                          />
                        );
                      }
                      return null;
                    })}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Volume Chart */}
            {hasVolume && (
              <div className="bg-slate-700 rounded-lg border border-slate-600 p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Volume</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis
                      dataKey="date"
                      stroke="#94a3b8"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: '1px solid #475569',
                      }}
                      labelStyle={{ color: '#f1f5f9' }}
                    />
                    <Legend />
                    {columns.map((col) => {
                      if (col.toLowerCase().includes('volume')) {
                        return (
                          <Bar
                            key={col}
                            dataKey={col}
                            fill={getVolumeColor(col)}
                            isAnimationActive={false}
                          />
                        );
                      }
                      return null;
                    })}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Value Chart */}
            {hasValue && (
              <div className="bg-slate-700 rounded-lg border border-slate-600 p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Value</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis
                      dataKey="date"
                      stroke="#94a3b8"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: '1px solid #475569',
                      }}
                      labelStyle={{ color: '#f1f5f9' }}
                    />
                    <Legend />
                    {columns.map((col) => {
                      if (col.toLowerCase().includes('value')) {
                        return (
                          <Bar
                            key={col}
                            dataKey={col}
                            fill="#f59e0b"
                            isAnimationActive={false}
                          />
                        );
                      }
                      return null;
                    })}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Frequency Chart */}
            {hasFrequency && (
              <div className="bg-slate-700 rounded-lg border border-slate-600 p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Frequency</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis
                      dataKey="date"
                      stroke="#94a3b8"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: '1px solid #475569',
                      }}
                      labelStyle={{ color: '#f1f5f9' }}
                    />
                    <Legend />
                    {columns.map((col) => {
                      if (col.toLowerCase().includes('frequency')) {
                        return (
                          <Bar
                            key={col}
                            dataKey={col}
                            fill="#8b5cf6"
                            isAnimationActive={false}
                          />
                        );
                      }
                      return null;
                    })}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Net Sell Chart */}
            {hasNetSell && (
              <div className="bg-slate-700 rounded-lg border border-slate-600 p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Net Sell (Foreign)</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis
                      dataKey="date"
                      stroke="#94a3b8"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: '1px solid #475569',
                      }}
                      labelStyle={{ color: '#f1f5f9' }}
                    />
                    <Legend />
                    <Bar
                      dataKey="net_sell"
                      isAnimationActive={false}
                    >
                      {chartData.map((entry: any, index: number) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.net_sell >= 0 ? '#10b981' : '#ef4444'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Data Table */}
            <div className="col-span-1 lg:col-span-2 bg-slate-700 rounded-lg border border-slate-600 overflow-hidden">
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-slate-800">
                    <tr className="bg-slate-800 border-b border-slate-600">
                      {columns.map((col) => (
                        <th
                          key={col}
                          className="px-4 py-3 text-left font-semibold text-slate-300 whitespace-nowrap"
                        >
                          {col}
                        </th>
                      ))}
                      {hasNetSell && (
                        <th className="px-4 py-3 text-left font-semibold text-slate-300 whitespace-nowrap">
                          net_sell
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((row, idx) => (
                      <tr
                        key={idx}
                        className="border-b border-slate-600 hover:bg-slate-600 transition-colors"
                      >
                        {columns.map((col) => (
                          <td
                            key={col}
                            className="px-4 py-3 text-slate-300 whitespace-nowrap"
                          >
                            {row[col] !== null && row[col] !== undefined
                              ? typeof row[col] === 'number'
                                ? row[col].toLocaleString('id-ID')
                                : String(row[col])
                              : '-'}
                          </td>
                        ))}
                        {hasNetSell && (
                          <td
                            className={`px-4 py-3 whitespace-nowrap font-semibold ${
                              row.net_sell >= 0
                                ? 'text-green-400'
                                : 'text-red-400'
                            }`}
                          >
                            {row.net_sell !== null && row.net_sell !== undefined
                              ? typeof row.net_sell === 'number'
                                ? row.net_sell.toLocaleString('id-ID')
                                : String(row.net_sell)
                              : '-'}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="bg-slate-800 px-4 py-3 border-t border-slate-600 text-sm text-slate-400">
                Showing {data.length} records for {searchQuery}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
