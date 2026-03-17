import { useState, useEffect } from 'react';

interface ForeignData {
  rank: number;
  code: string;
  value: number;
  average: number;
  frequency: number;
}

export const useForeignData = (tradeDate: string) => {
  const [data, setData] = useState<ForeignData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Use Express proxy server for API calls
        const baseUrl = import.meta.env.DEV ? 'http://localhost:3001' : '';
        const url = `${baseUrl}/api/foreign?tradeDate=${tradeDate}`;
        const resp = await fetch(url);

        if (!resp.ok) throw new Error(`Fetch Stockbit gagal: ${resp.status}`);
        const json = await resp.json();
        const rawData = json?.data?.total || [];
        const rows = rawData.map((item: any) => ({
          rank: item.rank,
          code: item.code,
          value: item.value.raw,
          average: item.average.raw,
          frequency: item.frequency.raw,
        }));
        setData(rows);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    if (tradeDate) {
      fetchData();
    }
  }, [tradeDate]);

  return { data, loading, error };
};