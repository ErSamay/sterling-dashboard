import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const dashboards = [
    {
      title: 'Home',
      path: '/',
      icon: '🏠',
      description: 'Main dashboard overview'
    },
    {
      title: 'Brokerage Dashboard',
      path: '/dashboard',
      icon: '🏢',
      description: 'Comprehensive brokerage analytics'
    },
    {
      title: 'Market Analytics',
      path: '/market',
      icon: '📊',
      description: 'Real estate market insights'
    },
    {
      title: 'Performance Analytics',
      path: '/analytics',
      icon: '📈',
      description: 'Performance metrics dashboard'
    }
  ];

  const isActivePath = (path) => {
    return location.pathname === path;
  };

  return (
    <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
      <div className="flex items-center justify-between h-16 px-6 bg-gradient-to-r from-orange-500 to-orange-600">
        <h1 className="text-white text-lg font-bold">Sterling RE</h1>
        <button 
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-white hover:text-gray-200 transition-colors"
        >
          ✕
        </button>
      </div>
      
      <nav className="mt-8">
        <div className="px-6 mb-6">
          <h2 className="text-xs uppercase tracking-wider text-gray-500 font-semibold">Navigation</h2>
        </div>
        
        {dashboards.map((dashboard, index) => (
          <button
            key={index}
            onClick={() => {
              navigate(dashboard.path);
              setSidebarOpen(false); // Close sidebar on mobile when navigating
            }}
            className={`w-full flex items-center px-6 py-3 transition-colors group ${
              isActivePath(dashboard.path)
                ? 'bg-orange-50 text-orange-600 border-r-2 border-orange-500'
                : 'text-gray-700 hover:bg-orange-50 hover:text-orange-600'
            }`}
          >
            <span className="mr-3 group-hover:scale-110 transition-transform">{dashboard.icon}</span>
            <div className="text-left">
              <div className={`font-medium ${isActivePath(dashboard.path) ? 'text-orange-600' : ''}`}>
                {dashboard.title}
              </div>
              <div className="text-xs text-gray-500 truncate">{dashboard.description}</div>
            </div>
          </button>
        ))}
      </nav>
      
      <div className="absolute bottom-0 left-0 right-0 p-6">
        <div className="bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg p-4 text-center">
          <div className="text-sm text-gray-600">Real Estate</div>
          <div className="font-semibold text-gray-800">Analytics Suite</div>
          <div className="text-xs text-gray-500 mt-1">v1.0.0</div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;