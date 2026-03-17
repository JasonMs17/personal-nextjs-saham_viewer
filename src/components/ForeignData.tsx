import React from 'react';
import { useForeignData } from '../hooks/useForeignData';

interface ForeignDataProps {
  tradeDate: string;
  onSymbolClick: (symbol: string) => void;
  onTradingViewClick: (symbol: string) => void;
  onHistoricalClick: (symbol: string) => void;
}

const formatValue = (value: number): string => {
  return new Intl.NumberFormat('id-ID', {
    notation: 'compact',
    compactDisplay: 'short',
    maximumFractionDigits: 1
  }).format(value);
};

const ForeignData: React.FC<ForeignDataProps> = ({ tradeDate, onSymbolClick, onTradingViewClick, onHistoricalClick }) => {
  const { data, loading, error } = useForeignData(tradeDate);

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-2 border-gray-300 border-t-blue-600"></div>
    </div>
  );
  if (error) return (
    <div className="border border-red-300 bg-red-50 text-red-700 px-6 py-4 rounded-lg">
      <strong>Error:</strong> {error}
    </div>
  );

  return (
    <div className="border border-gray-700 rounded-lg overflow-hidden">
      <div className="border-b border-gray-700 px-4 py-3 bg-gray-800">
        <h2 className="text-lg font-semibold text-gray-100">Data Foreign Investor</h2>
        <p className="text-sm text-gray-400 mt-1">Tanggal: {new Date(tradeDate).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-700 bg-gray-800">
              <th className="px-3 py-2 text-left text-xs font-semibold text-gray-100">Rank</th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-gray-100">Code</th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-gray-100">Value</th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-gray-100">Average</th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-gray-100">Frequency</th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-gray-100">Action</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => (
              <tr key={index} className="border-b border-gray-700 hover:bg-gray-700 transition-colors duration-150">
                <td className="px-3 py-2 text-xs font-medium text-gray-100">{item.rank}</td>
                <td className="px-3 py-2 text-xs text-gray-100 font-mono">{item.code}</td>
                <td className="px-3 py-2 text-xs text-gray-100">{formatValue(item.value)}</td>
                <td className="px-3 py-2 text-xs text-gray-100">{item.average.toLocaleString()}</td>
                <td className="px-3 py-2 text-xs text-gray-100">{item.frequency.toLocaleString()}</td>
                <td className="px-3 py-2 text-xs">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onSymbolClick(item.code)}
                      className="px-3 py-1 rounded-lg border border-blue-600 bg-blue-900 text-blue-300 hover:bg-blue-800 transition-colors duration-200 font-medium text-xs"
                      title="Open in Stockbit"
                    >
                      🌐
                    </button>
                    <button
                      onClick={() => onTradingViewClick(item.code)}
                      className="px-3 py-1 rounded-lg border border-green-600 bg-green-900 text-green-300 hover:bg-green-800 transition-colors duration-200 font-medium text-xs"
                      title="View in TradingView"
                    >
                      📊
                    </button>
                    <button
                      onClick={() => onHistoricalClick(item.code)}
                      className="px-3 py-1 rounded-lg border border-purple-600 bg-purple-900 text-purple-300 hover:bg-purple-800 transition-colors duration-200 font-medium text-xs"
                      title="View Historical Data"
                    >
                      📈
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p className="text-sm">Tidak ada data untuk tanggal ini.</p>
        </div>
      )}
    </div>
  );
};

export default ForeignData;