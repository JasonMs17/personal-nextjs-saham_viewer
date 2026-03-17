import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api/historical': {
        target: 'https://exodus.stockbit.com/company-price-feed/historical/summary',
        changeOrigin: true,
        rewrite: (path) => {
          const params = new URLSearchParams(path.split('?')[1]);
          const symbol = path.split('/').pop()?.split('?')[0];
          const startDate = params.get('startDate');
          const endDate = params.get('endDate');
          return `/${symbol}?period=HS_PERIOD_DAILY&start_date=${startDate}&end_date=${endDate}&limit=100&page=1`;
        },
        headers: {
          'accept': 'application/json',
          'sb-platform': 'web',
          'sb-client': 'web',
        },
      },
      '/api/foreign': {
        target: 'https://exodus.stockbit.com/order-trade/top-stock',
        changeOrigin: true,
        rewrite: (path) => {
          const params = new URLSearchParams(path.split('?')[1]);
          const tradeDate = params.get('tradeDate');
          return `?end=${tradeDate}&start=${tradeDate}&investor_type=INVESTOR_TYPE_FOREIGN&market_type=MARKET_TYPE_ALL&value_type=VALUE_TYPE_TOTAL&page=1`;
        },
        headers: {
          'accept': 'application/json',
        },
      },
    },
  },
})
