import React, { useMemo } from 'react';
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useHistoricalData } from '../hooks/useHistoricalData';

interface HistoricalChartProps {
  symbol: string;
  startDate: string;
  endDate: string;
}

const HistoricalChart: React.FC<HistoricalChartProps> = ({ symbol, startDate, endDate }) => {
  const { data, loading, error } = useHistoricalData(symbol, startDate, endDate);

  const timeSeriesData = useMemo(() => {
    if (data.length === 0) return [];
    
    return data.map((item) => ({
      date: item.date.split('-').slice(1).reverse().join('/'),
      volume: item.volume / 1000000,
      frequency: item.frequency,
      netForeign: item.netForeign / 1000000000,
      changePercentage: item.changePercentage,
      value: item.value / 1000000000,
    })).reverse();
  }, [data]);

  if (loading) return (
    <div className="flex justify-center items-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-2 border-gray-600 border-t-blue-500"></div>
    </div>
  );

  if (error) return (
    <div className="border border-red-600 bg-red-900 text-red-300 px-6 py-4 rounded-lg">
      <strong>Error:</strong> {error}
    </div>
  );

  if (timeSeriesData.length === 0) return (
    <div className="text-center py-8 text-gray-400">
      <p className="text-sm">No data available for this period.</p>
    </div>
  );

  return (
    <div className="mb-6">
      <div className="border border-gray-700 rounded-lg overflow-hidden bg-gray-800 mb-4">
        <div className="border-b border-gray-700 px-4 py-3 bg-gray-800">
          <h2 className="text-sm font-semibold text-gray-100">Correlation Analysis - {symbol}</h2>
          <p className="text-xs text-gray-400 mt-1">Lihat korelasi setiap variabel vs perubahan harga</p>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        {/* Chart 1: Net Foreign vs Price Change */}
        <div className="border border-gray-700 rounded-lg overflow-hidden bg-gray-800">
          <div className="border-b border-gray-700 px-4 py-2 bg-gray-800">
            <h3 className="text-xs font-semibold text-gray-100">Net Foreign vs Price Change</h3>
          </div>
          <div className="p-2 bg-gray-900">
            <ResponsiveContainer width="100%" height={250}>
              <ComposedChart data={timeSeriesData} margin={{ top: 10, right: 20, left: 0, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
                  angle={-45} 
                  textAnchor="end" 
                  height={70}
                  tick={{ fill: '#9CA3AF', fontSize: 10 }}
                  stroke="#4B5563"
                />
                <YAxis 
                  yAxisId="left"
                  tick={{ fill: '#9CA3AF', fontSize: 10 }}
                  stroke="#4B5563"
                  width={50}
                />
                <YAxis 
                  yAxisId="right" 
                  orientation="right"
                  tick={{ fill: '#9CA3AF', fontSize: 10 }}
                  stroke="#4B5563"
                  width={50}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '6px', fontSize: '11px' }}
                  labelStyle={{ color: '#E5E7EB', fontSize: '11px' }}
                  formatter={(value: any) => typeof value === 'number' ? value.toFixed(2) : value}
                />
                <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '11px' }} />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="netForeign" 
                  stroke="#FBBF24" 
                  dot={false}
                  strokeWidth={2}
                  name="Net Foreign (B)"
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="changePercentage" 
                  stroke="#F87171" 
                  dot={false}
                  strokeWidth={2}
                  name="Price Change (%)"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Volume vs Price Change */}
        <div className="border border-gray-700 rounded-lg overflow-hidden bg-gray-800">
          <div className="border-b border-gray-700 px-4 py-2 bg-gray-800">
            <h3 className="text-xs font-semibold text-gray-100">Volume vs Price Change</h3>
          </div>
          <div className="p-2 bg-gray-900">
            <ResponsiveContainer width="100%" height={250}>
              <ComposedChart data={timeSeriesData} margin={{ top: 10, right: 20, left: 0, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
                  angle={-45} 
                  textAnchor="end" 
                  height={70}
                  tick={{ fill: '#9CA3AF', fontSize: 10 }}
                  stroke="#4B5563"
                />
                <YAxis 
                  yAxisId="left"
                  tick={{ fill: '#9CA3AF', fontSize: 10 }}
                  stroke="#4B5563"
                  width={50}
                />
                <YAxis 
                  yAxisId="right" 
                  orientation="right"
                  tick={{ fill: '#9CA3AF', fontSize: 10 }}
                  stroke="#4B5563"
                  width={50}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '6px', fontSize: '11px' }}
                  labelStyle={{ color: '#E5E7EB', fontSize: '11px' }}
                  formatter={(value: any) => typeof value === 'number' ? value.toFixed(2) : value}
                />
                <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '11px' }} />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="volume" 
                  stroke="#60A5FA" 
                  dot={false}
                  strokeWidth={2}
                  name="Volume (M)"
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="changePercentage" 
                  stroke="#F87171" 
                  dot={false}
                  strokeWidth={2}
                  name="Price Change (%)"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Frequency vs Price Change */}
        <div className="border border-gray-700 rounded-lg overflow-hidden bg-gray-800">
          <div className="border-b border-gray-700 px-4 py-2 bg-gray-800">
            <h3 className="text-xs font-semibold text-gray-100">Frequency vs Price Change</h3>
          </div>
          <div className="p-2 bg-gray-900">
            <ResponsiveContainer width="100%" height={250}>
              <ComposedChart data={timeSeriesData} margin={{ top: 10, right: 20, left: 0, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
                  angle={-45} 
                  textAnchor="end" 
                  height={70}
                  tick={{ fill: '#9CA3AF', fontSize: 10 }}
                  stroke="#4B5563"
                />
                <YAxis 
                  yAxisId="left"
                  tick={{ fill: '#9CA3AF', fontSize: 10 }}
                  stroke="#4B5563"
                  width={50}
                />
                <YAxis 
                  yAxisId="right" 
                  orientation="right"
                  tick={{ fill: '#9CA3AF', fontSize: 10 }}
                  stroke="#4B5563"
                  width={50}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '6px', fontSize: '11px' }}
                  labelStyle={{ color: '#E5E7EB', fontSize: '11px' }}
                  formatter={(value: any) => typeof value === 'number' ? value.toFixed(2) : value}
                />
                <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '11px' }} />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="frequency" 
                  stroke="#34D399" 
                  dot={false}
                  strokeWidth={2}
                  name="Frequency"
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="changePercentage" 
                  stroke="#F87171" 
                  dot={false}
                  strokeWidth={2}
                  name="Price Change (%)"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Value vs Price Change */}
        <div className="border border-gray-700 rounded-lg overflow-hidden bg-gray-800">
          <div className="border-b border-gray-700 px-4 py-2 bg-gray-800">
            <h3 className="text-xs font-semibold text-gray-100">Transaction Value vs Price Change</h3>
          </div>
          <div className="p-2 bg-gray-900">
            <ResponsiveContainer width="100%" height={250}>
              <ComposedChart data={timeSeriesData} margin={{ top: 10, right: 20, left: 0, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
                  angle={-45} 
                  textAnchor="end" 
                  height={70}
                  tick={{ fill: '#9CA3AF', fontSize: 10 }}
                  stroke="#4B5563"
                />
                <YAxis 
                  yAxisId="left"
                  tick={{ fill: '#9CA3AF', fontSize: 10 }}
                  stroke="#4B5563"
                  width={50}
                />
                <YAxis 
                  yAxisId="right" 
                  orientation="right"
                  tick={{ fill: '#9CA3AF', fontSize: 10 }}
                  stroke="#4B5563"
                  width={50}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '6px', fontSize: '11px' }}
                  labelStyle={{ color: '#E5E7EB', fontSize: '11px' }}
                  formatter={(value: any) => typeof value === 'number' ? value.toFixed(2) : value}
                />
                <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '11px' }} />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="value" 
                  stroke="#8B5CF6" 
                  dot={false}
                  strokeWidth={2}
                  name="Value (B)"
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="changePercentage" 
                  stroke="#F87171" 
                  dot={false}
                  strokeWidth={2}
                  name="Price Change (%)"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HistoricalChart;
