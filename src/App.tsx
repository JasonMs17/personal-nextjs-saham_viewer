import { useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import Dashboard from './Dashboard';
import HistoryPage from './pages/HistoryPage';
import SektorPage from './pages/SektorPage';
import EmitenDetailPage from './pages/EmitenDetailPage';
import RekapPage from './pages/RekapPage';

function App() {
  const [selectedSymbol, setSelectedSymbol] = useState<string>('BBCA');
  const navigate = useNavigate();

  return (
    <Routes>
      <Route 
        path="/" 
        element={
          <Dashboard
            onNavigateToHistory={(symbol) => {
              setSelectedSymbol(symbol);
              navigate('/history');
            }}
            onNavigateToSektor={() => navigate('/sektor')}
            onNavigateToEmitenDetail={() => navigate('/emitenDetail')}
            onNavigateToRekap={() => navigate('/rekap')}
          />
        } 
      />
      <Route 
        path="/history" 
        element={
          <HistoryPage
            onNavigateToDashboard={() => navigate('/')}
            initialSymbol={selectedSymbol}
          />
        } 
      />
      <Route 
        path="/sektor" 
        element={
          <SektorPage onNavigateToDashboard={() => navigate('/')} />
        } 
      />
      <Route 
        path="/emitenDetail" 
        element={
          <EmitenDetailPage onNavigateToDashboard={() => navigate('/')} />
        } 
      />
      <Route 
        path="/rekap" 
        element={
          <RekapPage onNavigateToDashboard={() => navigate('/')} />
        } 
      />
    </Routes>
  );
}

export default App;
