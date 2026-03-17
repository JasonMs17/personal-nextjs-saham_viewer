import React, { useState } from 'react';
import HistoricalData from '../components/HistoricalData';
import HistoricalChart from '../components/HistoricalChart';

const HistoryPage: React.FC<{ onNavigateToDashboard: () => void; initialSymbol?: string }> = ({ onNavigateToDashboard, initialSymbol }) => {
  const today = new Date();
  const oneWeekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [symbol, setSymbol] = useState(initialSymbol || 'BBCA');
  const [searchInput, setSearchInput] = useState('');
  const [startDate, setStartDate] = useState(oneWeekAgo.toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(today.toISOString().split('T')[0]);

  const handleSearch = () => {
    if (searchInput.trim()) {
      setSymbol(searchInput.toUpperCase());
      setSearchInput('');
    }
  };

  const setQuickRange = (days: number) => {
    const end = new Date();
    const start = new Date(end.getTime() - days * 24 * 60 * 60 * 1000);
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="h-screen w-screen bg-gray-900 flex flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="h-12 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-6 flex-shrink-0 w-full">
        <div className="flex items-center space-x-3">
          <h3 className="text-sm font-semibold text-gray-100">Historical Data - {symbol}</h3>
          <button
            onClick={onNavigateToDashboard}
            className="px-3 py-1.5 rounded-md border border-gray-600 hover:bg-gray-700 text-gray-300 hover:text-gray-100 transition-colors duration-150 text-xs font-medium"
            title="Back to Dashboard"
          >
            ← Dashboard
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto scrollbar-thin scrollbar-track-gray-800 scrollbar-thumb-gray-600 hover:scrollbar-thumb-gray-500">
        <div className="px-6 py-6 min-w-max">
          {/* Search Section */}
          <div className="mb-6">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Cari Saham</h2>
            <div className="flex items-center space-x-2 max-w-sm">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Masukkan kode saham"
                className="flex-1 px-3 py-2.5 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm text-gray-100 placeholder-gray-500 bg-gray-800 transition-all duration-150"
              />
              <button
                onClick={handleSearch}
                className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold transition-colors duration-150 text-sm shadow-sm hover:shadow-md"
              >
                Search
              </button>
            </div>
          </div>

          {/* Date Range Section */}
          <div className="mb-6">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Periode Tanggal</h2>
            
            {/* Quick Select Buttons */}
            <div className="mb-4">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setQuickRange(7)}
                  className="px-4 py-2 rounded-lg border border-gray-600 hover:border-blue-500 hover:bg-gray-700 transition-all duration-150 text-gray-300 hover:text-blue-400 font-medium text-xs"
                >
                  1 Week
                </button>
                <button
                  onClick={() => setQuickRange(30)}
                  className="px-4 py-2 rounded-lg border border-gray-600 hover:border-blue-500 hover:bg-gray-700 transition-all duration-150 text-gray-300 hover:text-blue-400 font-medium text-xs"
                >
                  1 Month
                </button>
                <button
                  onClick={() => setQuickRange(90)}
                  className="px-4 py-2 rounded-lg border border-gray-600 hover:border-blue-500 hover:bg-gray-700 transition-all duration-150 text-gray-300 hover:text-blue-400 font-medium text-xs"
                >
                  3 Months
                </button>
                <button
                  onClick={() => setQuickRange(365)}
                  className="px-4 py-2 rounded-lg border border-gray-600 hover:border-blue-500 hover:bg-gray-700 transition-all duration-150 text-gray-300 hover:text-blue-400 font-medium text-xs"
                >
                  1 Year
                </button>
              </div>
            </div>

            {/* Date Pickers */}
            <div className="flex items-end space-x-3 max-w-2xl">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-gray-300 mb-2">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  max={endDate}
                  className="w-full px-3 py-2.5 border border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm text-gray-100 bg-gray-800 transition-all duration-150 cursor-pointer"
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-semibold text-gray-300 mb-2">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2.5 border border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm text-gray-100 bg-gray-800 transition-all duration-150 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Data Chart */}
          <HistoricalChart symbol={symbol} startDate={startDate} endDate={endDate} />

          {/* Data Table */}
          <HistoricalData symbol={symbol} startDate={startDate} endDate={endDate} />
        </div>
      </div>
    </div>
  );
};

export default HistoryPage;
