import React, { useState, useMemo, useEffect } from 'react';
import idxData from '../assets/idx.json';

interface StockData {
  companyName: string;
  stockCode: string;
  sector: string;
  subSector: string;
  industry: string;
  subIndustry: string;
  marketCapital: number;
  tRevenue: number;
  npm: number;
  per: number;
  pbv: number;
  roa: number;
  roe: number;
  der: number;
  week4PC: number;
  week13PC: number;
  week26PC: number;
  week52PC: number;
  ytdpc: number;
  mtdpc: number;
}

type SortDirection = 'asc' | 'desc' | null;

const SektorPage: React.FC<{ onNavigateToDashboard: () => void }> = ({ onNavigateToDashboard }) => {
  const [stocks] = useState<StockData[]>(idxData.results);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSector, setSelectedSector] = useState<string>('');
  const [selectedSubSector, setSelectedSubSector] = useState<string>('');
  const [sortColumn, setSortColumn] = useState<string>('');
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  // Get unique sectors and subsectors
  const sectors = useMemo(() => {
    const unique = [...new Set(stocks.map(stock => stock.sector))].sort();
    return unique;
  }, [stocks]);

  const subSectors = useMemo(() => {
    if (!selectedSector) return [];
    const filtered = stocks.filter(stock => stock.sector === selectedSector);
    const unique = [...new Set(filtered.map(stock => stock.subSector))].sort();
    return unique;
  }, [stocks, selectedSector]);

  // Filter and sort data
  const filteredAndSortedStocks = useMemo(() => {
    let filtered = stocks.filter(stock => {
      const matchesSearch = stock.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           stock.stockCode.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSector = !selectedSector || stock.sector === selectedSector;
      const matchesSubSector = !selectedSubSector || stock.subSector === selectedSubSector;

      return matchesSearch && matchesSector && matchesSubSector;
    });

    if (sortColumn && sortDirection) {
      filtered.sort((a, b) => {
        const aValue = (a as any)[sortColumn];
        const bValue = (b as any)[sortColumn];

        if (typeof aValue === 'string') {
          const comparison = aValue.localeCompare(bValue);
          return sortDirection === 'asc' ? comparison : -comparison;
        } else {
          const comparison = aValue - bValue;
          return sortDirection === 'asc' ? comparison : -comparison;
        }
      });
    }

    return filtered;
  }, [stocks, searchTerm, selectedSector, selectedSubSector, sortColumn, sortDirection]);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : prev === 'desc' ? null : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (column: string) => {
    if (sortColumn !== column) return '↕️';
    if (sortDirection === 'asc') return '↑';
    if (sortDirection === 'desc') return '↓';
    return '↕️';
  };

  const formatNumber = (num: number, decimals: number = 2) => {
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(num);
  };

  const formatCurrency = (num: number) => {
    if (num >= 1e12) {
      return `Rp ${(num / 1e12).toFixed(2)}T`;
    } else if (num >= 1e9) {
      return `Rp ${(num / 1e9).toFixed(2)}B`;
    } else if (num >= 1e6) {
      return `Rp ${(num / 1e6).toFixed(2)}M`;
    }
    return `Rp ${formatNumber(num, 0)}`;
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedSector('');
    setSelectedSubSector('');
    setSortColumn('');
    setSortDirection(null);
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100">
      {/* Sidebar */}
      <div className="w-80 bg-gray-800 border-r border-gray-700 p-6 overflow-y-auto">
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-100">Filters</h2>

          {/* Search */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2 text-gray-300">Search</label>
            <input
              type="text"
              placeholder="Search by company name or code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Sector Filter */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2 text-gray-300">Sector</label>
            <select
              value={selectedSector}
              onChange={(e) => {
                setSelectedSector(e.target.value);
                setSelectedSubSector(''); // Reset subsector when sector changes
              }}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Sectors</option>
              {sectors.map(sector => (
                <option key={sector} value={sector}>{sector}</option>
              ))}
            </select>
          </div>

          {/* SubSector Filter */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2 text-gray-300">Sub Sector</label>
            <select
              value={selectedSubSector}
              onChange={(e) => setSelectedSubSector(e.target.value)}
              disabled={!selectedSector}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">All Sub Sectors</option>
              {subSectors.map(subSector => (
                <option key={subSector} value={subSector}>{subSector}</option>
              ))}
            </select>
          </div>

          {/* Clear Filters */}
          <button
            onClick={clearFilters}
            className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors"
          >
            Clear All Filters
          </button>
        </div>

        {/* Stats */}
        <div className="border-t border-gray-700 pt-4">
          <h3 className="text-sm font-medium mb-2 text-gray-300">Results</h3>
          <p className="text-2xl font-bold text-blue-400">{filteredAndSortedStocks.length}</p>
          <p className="text-xs text-gray-400">companies found</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <div className="p-6 h-full overflow-y-auto">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-100 mb-2">Stock Sectors</h1>
              <p className="text-gray-400">Explore Indonesian stock market by sectors and sub-sectors</p>
            </div>
            <button
              onClick={onNavigateToDashboard}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors flex items-center space-x-2"
            >
              <span>←</span>
              <span>Back to Dashboard</span>
            </button>
          </div>

          {/* Table */}
          <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-700">
                  <tr>
                    <th
                      className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600"
                      onClick={() => handleSort('stockCode')}
                    >
                      Code {getSortIcon('stockCode')}
                    </th>
                    <th
                      className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600"
                      onClick={() => handleSort('companyName')}
                    >
                      Company {getSortIcon('companyName')}
                    </th>
                    <th
                      className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600"
                      onClick={() => handleSort('sector')}
                    >
                      Sector {getSortIcon('sector')}
                    </th>
                    <th
                      className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600"
                      onClick={() => handleSort('subSector')}
                    >
                      Sub Sector {getSortIcon('subSector')}
                    </th>
                    <th
                      className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600"
                      onClick={() => handleSort('marketCapital')}
                    >
                      Market Cap {getSortIcon('marketCapital')}
                    </th>
                    <th
                      className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600"
                      onClick={() => handleSort('per')}
                    >
                      P/E {getSortIcon('per')}
                    </th>
                    <th
                      className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600"
                      onClick={() => handleSort('pbv')}
                    >
                      P/BV {getSortIcon('pbv')}
                    </th>
                    <th
                      className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600"
                      onClick={() => handleSort('roe')}
                    >
                      ROE {getSortIcon('roe')}
                    </th>
                    <th
                      className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600"
                      onClick={() => handleSort('week52PC')}
                    >
                      52W % {getSortIcon('week52PC')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {filteredAndSortedStocks.map((stock, index) => (
                    <tr key={`${stock.stockCode}-${index}`} className="hover:bg-gray-700">
                      <td className="px-4 py-3 text-sm font-medium text-blue-400">
                        {stock.stockCode}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-100 max-w-xs truncate" title={stock.companyName}>
                        {stock.companyName}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-300">
                        {stock.sector}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-300">
                        {stock.subSector}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-100">
                        {formatCurrency(stock.marketCapital)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-100">
                        {stock.per ? formatNumber(stock.per) : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-100">
                        {stock.pbv ? formatNumber(stock.pbv) : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-100">
                        {stock.roe ? formatNumber(stock.roe) + '%' : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          stock.week52PC >= 0
                            ? 'bg-green-900 text-green-300'
                            : 'bg-red-900 text-red-300'
                        }`}>
                          {stock.week52PC ? formatNumber(stock.week52PC) + '%' : '-'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {filteredAndSortedStocks.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-400 text-lg">No companies found matching your criteria.</p>
              <button
                onClick={clearFilters}
                className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SektorPage;