import { useState, useEffect } from "react";

interface HistoricalData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  change: number;
  changePercentage: number;
  value: number;
  frequency: number;
  foreignBuy: number;
  foreignSell: number;
  netForeign: number;
  average: number;
}

export const useHistoricalData = (
  symbol: string,
  startDate: string,
  endDate: string
) => {
  const [data, setData] = useState<HistoricalData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Use Express proxy server for API calls
        const baseUrl = import.meta.env.DEV ? 'http://localhost:3001' : '';
        const url = `${baseUrl}/api/historical/${symbol}?startDate=${startDate}&endDate=${endDate}`;
        
        const resp = await fetch(url);

        if (!resp.ok)
          throw new Error(`Fetch historical data gagal: ${resp.status}`);
        const json = await resp.json();
        const rawData = json?.data?.result || [];
        const rows = rawData.map((item: any) => ({
          date: item.date,
          open: item.open || 0,
          high: item.high || 0,
          low: item.low || 0,
          close: item.close || 0,
          volume: item.volume || 0,
          change: item.change || 0,
          changePercentage: item.change_percentage || 0,
          value: item.value || 0,
          frequency: item.frequency || 0,
          foreignBuy: item.foreign_buy || 0,
          foreignSell: item.foreign_sell || 0,
          netForeign: item.net_foreign || 0,
          average: item.average || 0,
        }));
        setData(rows);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    if (symbol && startDate && endDate) {
      fetchData();
    }
  }, [symbol, startDate, endDate]);

  return { data, loading, error };
};
