import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MarketAnalytics from './pages/MarketAnalytics';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import HomePage from './component/HomePage';

const App = () => {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          {/* Home Page Route */}
          <Route path="/" element={<HomePage />} />
          
          {/* Dashboard Route */}
          <Route path="/dashboard" element={<Dashboard />} />
          
          
          <Route path="/market" element={<MarketAnalytics />} />
          
          {/* Analytics Route */}
          <Route path="/analytics" element={<Analytics />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;