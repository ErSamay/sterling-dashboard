import React from 'react';
import { useLocation } from 'react-router-dom';

const Navbar = ({ setSidebarOpen }) => {
  const location = useLocation();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Home Dashboard';
      case '/dashboard':
        return 'Brokerage Dashboard';
      case '/market':
        return 'Market Analytics';
      case '/analytics':
        return 'Performance Analytics';
      default:
        return 'Dashboard';
    }
  };

  return (
    <nav className="bg-white shadow-md border-b border-gray-200">
      <div className="px-6 h-16 flex items-center justify-between">
        <div className="flex items-center">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-gray-600 hover:text-gray-900 transition-colors mr-4"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
            </svg>
          </button>
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text ">
              Sterling Real Estate Group
            </h1>
            <div className="text-sm text-gray-500">{getPageTitle()}</div>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-2 bg-gray-100 rounded-full px-4 py-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-600">System Online</span>
          </div>
          
          {/* Notification Bell */}
          <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors relative">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-5 5v-5h-5z"></path>
            </svg>
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          
          {/* User Menu */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-orange-400 to-red-400 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-semibold">SR</span>
            </div>
            <span className="hidden md:block text-sm text-gray-700">Sterling Admin</span>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;