import { useState, useEffect } from "react";

interface StockData {
  data?: unknown;
  error?: string;
}

export function useStockData(code: string | null) {
  const [data, setData] = useState<StockData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code) {
      setData(null);
      return;
    }

    const fetchStockData = async () => {
      setLoading(true);
      setError(null);

      try {
        // Call our secure Next.js API endpoint
        // The token is never exposed to the frontend
        const response = await fetch(`/api/stocks?code=${code}`);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        if (result.error) {
          throw new Error(result.error);
        }

        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchStockData();
  }, [code]);

  return { data, loading, error };
}
