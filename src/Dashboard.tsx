import React, { useState } from 'react';
import ForeignData from './components/ForeignData';
import TradingViewWidget from './components/TradingViewWidget';
import HistoricalData from './components/HistoricalData';

const Dashboard: React.FC<{
  onNavigateToHistory: (symbol: string) => void;
  onNavigateToSektor: () => void;
  onNavigateToEmitenDetail?: () => void;
  onNavigateToRekap?: () => void;
}> = ({ onNavigateToHistory, onNavigateToSektor, onNavigateToEmitenDetail, onNavigateToRekap }) => {
  const [tradeDate, setTradeDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
  const [selectedTradingViewSymbol, setSelectedTradingViewSymbol] = useState<string | null>(null);
  const [selectedHistoricalSymbol, setSelectedHistoricalSymbol] = useState<string | null>(null);
  const [isWebviewOpen, setIsWebviewOpen] = useState(false);
  const [webviewMode, setWebviewMode] = useState<'stockbit' | 'tradingview' | 'historical'>('stockbit');

  const handlePrevDate = () => {
    const date = new Date(tradeDate);
    date.setDate(date.getDate() - 1);
    setTradeDate(date.toISOString().split('T')[0]);
  };

  const handleNextDate = () => {
    const today = new Date().toISOString().split('T')[0];
    const date = new Date(tradeDate);
    const nextDate = new Date(date.getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    // Jangan bisa lebih dari hari ini (H-1 maksimal hari ini)
    if (nextDate <= today) {
      setTradeDate(nextDate);
    }
  };

  return (
    <div className="h-screen w-screen bg-gray-900 flex flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="h-12 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-4 flex-shrink-0 w-full">
        <div className="flex items-center space-x-2">
          <h3 className="text-sm font-semibold text-gray-100">
            {webviewMode === 'stockbit' ? (selectedSymbol ? `Stockbit - ${selectedSymbol}` : 'Stockbit') : 
             webviewMode === 'tradingview' ? (selectedTradingViewSymbol ? `TradingView - ${selectedTradingViewSymbol}` : 'TradingView') :
             (selectedHistoricalSymbol ? `Historical - ${selectedHistoricalSymbol}` : 'Historical')}
          </h3>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={onNavigateToSektor}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors duration-200 text-gray-300 hover:text-gray-100"
            title="Sectors Page"
          >
            🏢
          </button>
          <button
            onClick={() => onNavigateToHistory(selectedHistoricalSymbol || selectedSymbol || 'BBCA')}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors duration-200 text-gray-300 hover:text-gray-100"
            title="Full History Page"
          >
            📊
          </button>
          <button
            onClick={onNavigateToEmitenDetail}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors duration-200 text-gray-300 hover:text-gray-100"
            title="Emiten Details"
          >
            🔍
          </button>
          <button
            onClick={onNavigateToRekap}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors duration-200 text-gray-300 hover:text-gray-100"
            title="Database Recap"
          >
            💾
          </button>
          {isWebviewOpen && (
            <button
              onClick={() => setIsWebviewOpen(false)}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors duration-200 text-gray-300 hover:text-gray-100"
              title="Close panel"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex flex-1 w-full overflow-hidden">
        {/* Main Content */}
        <div className={`transition-all duration-300 overflow-y-auto scrollbar-hide-y ${isWebviewOpen ? 'w-1/2' : 'w-full max-w-1/2'}`}>
          <div className="px-4 py-6">
            <div className="mb-6">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">Pilih Tanggal</h2>
              <div className="flex items-center space-x-2 w-full">
                <button
                  onClick={handlePrevDate}
                  className="px-4 py-2 rounded-lg border border-gray-600 hover:bg-gray-700 transition-colors duration-200 text-gray-200 font-medium flex-shrink-0"
                >
                  ← Sebelumnya
                </button>
                <input
                  type="date"
                  value={tradeDate}
                  onChange={(e) => setTradeDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className="flex-1 px-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-200 bg-gray-800"
                />
                <button
                  onClick={handleNextDate}
                  className="px-4 py-2 rounded-lg border border-gray-600 hover:bg-gray-700 transition-colors duration-200 text-gray-200 font-medium flex-shrink-0"
                >
                  Selanjutnya →
                </button>
              </div>
            </div>

            <ForeignData 
              tradeDate={tradeDate} 
              onSymbolClick={(symbol) => {
                setSelectedSymbol(symbol);
                setWebviewMode('stockbit');
                setIsWebviewOpen(true);
              }}
              onTradingViewClick={(symbol) => {
                setSelectedTradingViewSymbol(symbol);
                setWebviewMode('tradingview');
                setIsWebviewOpen(true);
              }}
              onHistoricalClick={(symbol) => {
                setSelectedHistoricalSymbol(symbol);
                setWebviewMode('historical');
                setIsWebviewOpen(true);
              }}
            />
          </div>
        </div>

        {/* Panel */}
        {isWebviewOpen && (
          <div className="w-1/2 border-l border-gray-700 bg-gray-800 overflow-x-scroll overflow-y-auto scrollbar-hide-y h-full">
            {webviewMode === 'stockbit' ? (
              <iframe
                src={selectedSymbol ? `https://stockbit.com/symbol/${selectedSymbol}` : 'https://stockbit.com'}
                className="w-full h-full border-0"
                title="Stockbit"
              />
            ) : webviewMode === 'tradingview' ? (
              <TradingViewWidget symbol={selectedTradingViewSymbol || 'BREN'} />
            ) : (
              <div className="p-4">
                <HistoricalData 
                  symbol={selectedHistoricalSymbol || 'BBCA'} 
                  startDate={new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                  endDate={new Date().toISOString().split('T')[0]}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;