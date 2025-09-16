import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from './Layout';

const HomePage = () => {
  const [activeFeature, setActiveFeature] = useState(0);
  const navigate = useNavigate();

  const dashboards = [
    {
      title: 'Brokerage Dashboard',
      path: '/dashboard',
      icon: '🏢',
      description: 'Comprehensive brokerage analytics with closed deals, pending transactions, and agent performance metrics.',
      features: ['Closed Deal Tracking', 'Agent Performance', 'Revenue Analytics', 'Interactive Charts'],
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Market Analytics',
      path: '/market',
      icon: '📊',
      description: 'Real estate market insights with listing analytics, price trends, and property distribution data.',
      features: ['Listing Analytics', 'Price Trends', 'Property Distribution', 'Market Insights'],
      color: 'from-green-500 to-green-600'
    },
    {
      title: 'Performance Analytics',
      path: '/analytics',
      icon: '📈',
      description: 'Performance metrics dashboard with market rankings, revenue tracking, and operational insights.',
      features: ['Market Ranking', 'Revenue Tracking', 'Performance Metrics', 'Operational KPIs'],
      color: 'from-purple-500 to-purple-600'
    }
  ];

  const features = [
    'Real-time data editing and updates',
    'Interactive charts and visualizations',
    'Comprehensive analytics and insights',
    'Modern, responsive design',
    'Multi-dashboard architecture'
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % features.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [features.length]);

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-purple-900 text-white py-20 px-6">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-6xl mx-auto text-center">
          <div className="mb-6">
            <span className="inline-block px-4 py-2 bg-orange-500 text-white rounded-full text-sm font-semibold mb-4 animate-bounce">
              Real Estate Analytics Platform
            </span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white to-blue-200 bg-clip-text ">
            Sterling Insights
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
            Comprehensive real estate analytics suite with interactive dashboards, market insights, and performance tracking for modern brokerages.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={() => navigate('/dashboard')}
              className="px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
            >
              Explore Dashboards
            </button>
            <button className="px-8 py-4 border-2 border-white text-white hover:bg-white hover:text-blue-900 rounded-lg font-semibold text-lg transition-all duration-300">
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Features Showcase */}
      <section className="py-16 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Key Features</h2>
            <p className="text-xl text-gray-600">Everything you need for real estate analytics and insights</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className={`p-6 rounded-xl border-2 transition-all duration-300 ${
                  activeFeature === index 
                    ? 'border-orange-500 bg-orange-50 transform scale-105 shadow-xl' 
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-lg'
                }`}
              >
                <div className="text-3xl mb-4">
                  {['⚡', '📊', '🔍', '📱', '🏗️'][index]}
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{feature}</h3>
                <p className="text-gray-600 text-sm">
                  {[
                    'Edit values in real-time with instant visual feedback',
                    'Beautiful charts and graphs powered by Chart.js',
                    'Deep dive into market trends and property analytics',
                    'Fully responsive design that works on all devices',
                    'Scalable architecture with React Router and context'
                  ][index]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard Showcase */}
      <section className="py-16 px-6 bg-gray-100">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Available Dashboards</h2>
            <p className="text-xl text-gray-600">Three comprehensive dashboards for complete real estate insights</p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {dashboards.map((dashboard, index) => (
              <div 
                key={index}
                className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden group"
              >
                <div className={`h-2 bg-gradient-to-r ${dashboard.color}`}></div>
                <div className="p-6">
                  <div className="flex items-center mb-4">
                    <span className="text-4xl mr-4 group-hover:scale-110 transition-transform">{dashboard.icon}</span>
                    <h3 className="text-xl font-bold text-gray-800">{dashboard.title}</h3>
                  </div>
                  <p className="text-gray-600 mb-4 text-sm leading-relaxed">{dashboard.description}</p>
                  
                  <div className="space-y-2 mb-6">
                    {dashboard.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-center text-sm text-gray-600">
                        <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mr-2"></div>
                        {feature}
                      </div>
                    ))}
                  </div>
                  
                  <button
                    onClick={() => navigate(dashboard.path)}
                    className={`w-full py-3 rounded-lg font-semibold text-white bg-gradient-to-r ${dashboard.color} hover:shadow-lg transition-all duration-300 transform group-hover:scale-105`}
                  >
                    Open Dashboard
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 px-6 bg-gradient-to-r from-gray-800 to-gray-900 text-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Platform Statistics</h2>
            <p className="text-xl text-gray-300">Built for scale and performance</p>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { number: '3+', label: 'Interactive Dashboards' },
              { number: '50+', label: 'Editable Data Points' },
              { number: '10+', label: 'Chart Visualizations' },
              { number: '100%', label: 'Real-time Updates' }
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl lg:text-5xl font-bold text-orange-400 mb-2">{stat.number}</div>
                <div className="text-gray-300">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h3 className="text-2xl font-bold mb-2">Sterling Real Estate Group</h3>
          <p className="text-gray-400 mb-4">Empowering real estate decisions with data-driven insights</p>
          <div className="text-sm text-gray-500">
            © 2025 Sterling Real Estate Analytics Suite. Built with React, Chart.js, and Tailwind CSS.
          </div>
        </div>
      </footer>
    </Layout>
  );
};

export default HomePage;