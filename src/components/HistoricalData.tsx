import React from 'react';
import { useHistoricalData } from '../hooks/useHistoricalData';

interface HistoricalDataProps {
  symbol: string;
  startDate: string;
  endDate: string;
}

const HistoricalData: React.FC<HistoricalDataProps> = ({ symbol, startDate, endDate }) => {
  const { data, loading, error } = useHistoricalData(symbol, startDate, endDate);

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-2 border-gray-600 border-t-blue-500"></div>
    </div>
  );
  if (error) return (
    <div className="border border-red-600 bg-red-900 text-red-300 px-6 py-4 rounded-lg">
      <strong>Error:</strong> {error}
    </div>
  );

  return (
    <div className="border border-gray-700 rounded-lg overflow-auto scrollbar-thin scrollbar-track-gray-800 scrollbar-thumb-gray-600 hover:scrollbar-thumb-gray-500">
      <div className="border-b border-gray-700 px-4 py-2 bg-gray-800">
        <h2 className="text-sm font-semibold text-gray-100">Historical Data - {symbol}</h2>
        <p className="text-xs text-gray-400 mt-1">Period: {startDate} to {endDate}</p>
      </div>
      <div className="overflow-x-auto scrollbar-thin scrollbar-track-gray-800 scrollbar-thumb-gray-600 hover:scrollbar-thumb-gray-500">
        <table className="min-w-max text-sm border-collapse">
          <thead>
            <tr className="border-b border-gray-700 bg-gray-800">
              <th className="sticky left-0 px-2 py-1.5 text-left text-xs font-semibold text-gray-100 bg-gray-800 z-10 border-r border-gray-700 min-w-[5rem]">Date</th>
              <th className="sticky px-2 py-1.5 text-right text-xs font-semibold text-gray-100 bg-gray-800 z-10 border-r border-gray-700 min-w-[4rem]" style={{left: '5rem'}}>%</th>
              <th className="sticky px-2 py-1.5 text-right text-xs font-semibold text-gray-100 bg-gray-800 z-10 border-r border-gray-700 min-w-[5.5rem]" style={{left: '9rem'}}>Volume</th>
              <th className="sticky px-2 py-1.5 text-right text-xs font-semibold text-gray-100 bg-gray-800 z-10 border-r border-gray-700 min-w-[4rem]" style={{left: '14.5rem'}}>Freq</th>
              <th className="sticky px-2 py-1.5 text-right text-xs font-semibold text-gray-100 bg-gray-800 z-10 border-r border-gray-700 min-w-[4.5rem]" style={{left: '18.5rem'}}>Value (B)</th>
              <th className="sticky px-2 py-1.5 text-right text-xs font-semibold text-blue-400 bg-gray-800 z-10 border-r border-gray-700 min-w-[6rem]" style={{left: '23rem'}}>Net Impact (%)</th>
              <th className="px-2 py-1.5 text-right text-xs font-semibold text-gray-100">Open</th>
              {/* <th className="px-2 py-1.5 text-right text-xs font-semibold text-gray-100">High</th> */}
              {/* <th className="px-2 py-1.5 text-right text-xs font-semibold text-gray-100">Low</th> */}
              <th className="px-2 py-1.5 text-right text-xs font-semibold text-gray-100">Close</th>
              <th className="px-2 py-1.5 text-right text-xs font-semibold text-gray-100">Change</th>
              <th className="px-2 py-1.5 text-right text-xs font-semibold text-gray-100">Avg</th>
              <th className="px-2 py-1.5 text-right text-xs font-semibold text-green-400">F.Buy (B)</th>
              <th className="px-2 py-1.5 text-right text-xs font-semibold text-red-400">F.Sell (B)</th>
              <th className="px-2 py-1.5 text-right text-xs font-semibold text-gray-100">Net (B)</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => (
              <tr key={index} className="border-b border-gray-700 hover:bg-gray-700 transition-colors duration-100">
                <td className="sticky left-0 px-2 py-1.5 text-xs font-medium text-gray-100 bg-gray-900 z-10 border-r border-gray-700 min-w-[5rem]">{item.date.split('-').slice(1).reverse().join('/')}</td>
                <td className={`sticky px-2 py-1.5 text-xs font-medium text-right bg-gray-900 z-10 border-r border-gray-700 min-w-[4rem] ${item.changePercentage >= 0 ? 'text-green-400' : 'text-red-400'}`} style={{left: '5rem'}}>
                  {item.changePercentage >= 0 ? '+' : ''}{item.changePercentage.toFixed(2)}%
                </td>
                <td className="sticky px-2 py-1.5 text-xs text-gray-100 text-right bg-gray-900 z-10 border-r border-gray-700 min-w-[5.5rem]" style={{left: '9rem'}}>{item.volume.toLocaleString()}</td>
                <td className="sticky px-2 py-1.5 text-xs text-gray-100 text-right bg-gray-900 z-10 border-r border-gray-700 min-w-[4rem]" style={{left: '14.5rem'}}>{item.frequency.toLocaleString()}</td>
                <td className="sticky px-2 py-1.5 text-xs text-gray-100 text-right bg-gray-900 z-10 border-r border-gray-700 min-w-[4.5rem]" style={{left: '18.5rem'}}>{(item.value / 1000000000).toFixed(1)}</td>
                <td className="sticky px-2 py-1.5 text-xs text-blue-400 text-right font-medium bg-gray-900 z-10 border-r border-gray-700 min-w-[6rem]" style={{left: '23rem'}}>
                  {item.value > 0 ? ((Math.abs(item.netForeign) / item.value) * 100).toFixed(1) : '0.0'}%
                </td>
                <td className="px-2 py-1.5 text-xs text-gray-100 text-right">{item.open.toLocaleString()}</td>
                {/* <td className="px-2 py-1.5 text-xs text-gray-100 text-right">{item.high.toLocaleString()}</td> */}
                {/* <td className="px-2 py-1.5 text-xs text-gray-100 text-right">{item.low.toLocaleString()}</td> */}
                <td className="px-2 py-1.5 text-xs font-medium text-gray-100 text-right">{item.close.toLocaleString()}</td>
                <td className={`px-2 py-1.5 text-xs font-medium text-right ${item.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {item.change >= 0 ? '+' : ''}{item.change}
                </td>
                <td className="px-2 py-1.5 text-xs text-gray-100 text-right">{item.average.toLocaleString()}</td>
                <td className="px-2 py-1.5 text-xs text-green-400 text-right font-medium">{(item.foreignBuy / 1000000000).toFixed(1)}</td>
                <td className="px-2 py-1.5 text-xs text-red-400 text-right font-medium">{(item.foreignSell / 1000000000).toFixed(1)}</td>
                <td className={`px-2 py-1.5 text-xs font-medium text-right ${item.netForeign >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {(item.netForeign / 1000000000).toFixed(1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length === 0 && (
        <div className="text-center py-8 text-gray-400">
          <p className="text-sm">No data available for this period.</p>
        </div>
      )}
    </div>
  );
};

export default HistoricalData;
