import React, { createContext, useContext, useState } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { Edit2, Users, Building, TrendingUp, DollarSign, Award, BarChart3, Calendar, Target } from 'lucide-react';
import Layout from '../component/Layout';
import { EditableNumber } from './components/EditComponent';
import {  ErrorNotification } from './components/ErrorNotification';
import {  SuccessNotification } from './components/SuccessNotification';
import {validationRulesAnalytics , createValidator} from './utils/validationUtils';
import SharedStyles from './components/SharedStyles';


ChartJS.register(ArcElement, Tooltip, Legend);

const AnalyticsContext = createContext();

const AnalyticsProvider = ({ children }) => {
  const [data, setData] = useState({
    totalAgents: 32,
    activeAgents: 32,
    inactiveAgents: 0,
    offices: 1,
    
    allSidesRatio: 5.6,
    buySideRatio1: 4.9,
    buySideRatio2: 6,
    
    allSidesDays: 175,
    buySideDays1: 134,
    buySideDays2: 200,
    
    totalRevenue: 213,
    monthlySales: 18,
    weeklySales: 4,
    dailySales: 1,
    dealsPerAgent: 5,
    
    marketRank: 18
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const updateData = (key, value) => {
    // Clear any existing errors for this field
    setErrors(prev => ({
      ...prev,
      [key]: null
    }));

    setData(prev => ({
      ...prev,
      [key]: value
    }));

    // Show success message
    setSuccessMessage(`${key} updated successfully!`);
    setTimeout(() => setSuccessMessage(''), 2000);
  };

  const setError = (key, message) => {
    setErrors(prev => ({
      ...prev,
      [key]: message
    }));

    // Show error notification
    setErrorMessage(message);
    setTimeout(() => setErrorMessage(''), 4000);
  };

  const clearError = (key) => {
    setErrors(prev => ({
      ...prev,
      [key]: null
    }));
  };

  return (
    <AnalyticsContext.Provider value={{ data, updateData, errors, setError, clearError, successMessage, errorMessage }}>
      {children}
    </AnalyticsContext.Provider>
  );
};

const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalytics must be used within an AnalyticsProvider');
  }
  return context;
};

// Validation rules for different field types


const { validateInput } = createValidator(validationRulesAnalytics);

// Business logic validation
const validateBusinessLogic = (field, value, currentData) => {
  if (field === 'activeAgents') {
    const totalAgents = currentData.totalAgents;
    const inactiveAgents = currentData.inactiveAgents;
    if (value + inactiveAgents > totalAgents) {
      return { isValid: false, message: 'Active agents + inactive agents cannot exceed total agents' };
    }
  }

  if (field === 'inactiveAgents') {
    const totalAgents = currentData.totalAgents;
    const activeAgents = currentData.activeAgents;
    if (value + activeAgents > totalAgents) {
      return { isValid: false, message: 'Active agents + inactive agents cannot exceed total agents' };
    }
  }

  if (field === 'totalAgents') {
    const activeAgents = currentData.activeAgents;
    const inactiveAgents = currentData.inactiveAgents;
    if (value < activeAgents + inactiveAgents) {
      return { isValid: false, message: 'Total agents cannot be less than active + inactive agents' };
    }
  }

  return { isValid: true };
};

// Enhanced Stats Card Component
const StatCard = ({ 
  title, 
  subtitle, 
  value, 
  onUpdate, 
  field, 
  suffix = '', 
  size = 'medium', 
  color = 'text-gray-800',
  icon: Icon,
  gradientFrom = 'from-blue-500',
  gradientTo = 'to-purple-600'
}) => {
  const { errors, setError, clearError, data } = useAnalytics();
  const hasError = errors[field];

  const handleSave = (newValue) => {
    onUpdate(field, newValue);
  };

  return (
    <div className={`bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group ${hasError ? 'ring-2 ring-red-300' : ''}`}>
      <div className={`h-1 bg-gradient-to-r ${hasError ? 'from-red-500 to-red-600' : `${gradientFrom} ${gradientTo}`}`}></div>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-600 mb-1">{title}</h3>
            {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
          </div>
          {Icon && (
            <div className={`p-3 rounded-full bg-gradient-to-r ${hasError ? 'from-red-500 to-red-600' : `${gradientFrom} ${gradientTo}`} text-white group-hover:scale-110 transition-transform duration-300`}>
              <Icon size={20} />
            </div>
          )}
        </div>
        <div className={`${color} flex justify-center`}>
          <EditableNumber 
            value={value}
            onSave={handleSave}
            suffix={suffix}
            size={size}
            className={color}
            field={field}
            errors={errors}
            onClearError={clearError}
            onSetError={setError}
            validateInput={validateInput}
            validateBusinessLogic={validateBusinessLogic}
            currentState={data}
          />
        </div>
      </div>
    </div>
  );
};

const MarketRankBadge = () => {
  const { data, updateData, errors, setError, clearError } = useAnalytics();
  const hasError = errors['marketRank'];
  
  return (
    <div className="flex flex-col items-center">
      <div className="relative group">
        <div className={`w-40 h-40 rounded-full bg-gradient-to-br ${hasError ? 'from-red-400 via-red-500 to-red-600' : 'from-yellow-400 via-yellow-500 to-yellow-600'} flex items-center justify-center shadow-2xl group-hover:shadow-3xl transition-all duration-300`}>
          <div className={`w-36 h-36 rounded-full bg-gradient-to-br ${hasError ? 'from-red-300 to-red-500' : 'from-yellow-300 to-yellow-500'} flex items-center justify-center shadow-inner`}>
            <div className="text-center">
              <div className="text-sm font-semibold text-gray-700 mb-1">RANK</div>
              <EditableNumber
                value={data.marketRank}
                onSave={(value) => updateData('marketRank', value)}
                className="text-gray-800"
                size="large"
                field="marketRank"
                errors={errors}
                onClearError={clearError}
                onSetError={setError}
                validateInput={validateInput}
                validateBusinessLogic={validateBusinessLogic}
                currentState={data}
              />
            </div>
          </div>
        </div>
        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2">
          <div className={`w-24 h-8 bg-gradient-to-r ${hasError ? 'from-red-700 to-red-600' : 'from-amber-700 to-amber-600'} rounded-md shadow-lg flex items-center justify-center`}>
            <Award className="text-yellow-200" size={16} />
          </div>
        </div>
      </div>
      <div className="mt-4 text-center">
        <p className="text-sm font-medium text-gray-600">Market Position</p>
        <p className="text-xs text-gray-500">TTM Performance</p>
      </div>
    </div>
  );
};

const PerformanceChart = () => {
  const { data } = useAnalytics();
  
  const chartData = {
    labels: ['Active Agents', 'Monthly Sales', 'Weekly Sales', 'Daily Sales'],
    datasets: [
      {
        data: [data.activeAgents, data.monthlySales, data.weeklySales, data.dailySales],
        backgroundColor: [
          '#3B82F6',
          '#10B981',
          '#F59E0B',
          '#EF4444'
        ],
        borderWidth: 2,
        borderColor: '#ffffff'
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.parsed || 0;
            return `${label}: ${value}`;
          }
        }
      }
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-purple-500 to-pink-500"></div>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-800">Performance Overview</h3>
          <div className="p-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white">
            <BarChart3 size={20} />
          </div>
        </div>
        <div className="h-64">
          <Pie data={chartData} options={options} />
        </div>
      </div>
    </div>
  );
};

const AnalyticsDashboard = () => {
  const { data, updateData, successMessage, errorMessage, errors, setError, clearError } = useAnalytics();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6">
      <SuccessNotification successMessage={successMessage} />
      <ErrorNotification errorMessage={errorMessage} />
      <SharedStyles />
      
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Analytics Dashboard
          </h1>
          <div className="text-2xl font-semibold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text ">
            Sterling Real Estate Group
          </div>
          <p className="text-gray-600 mt-2">Comprehensive performance analytics and market insights</p>
        </div>

        {/* Agents & Offices Section */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-gray-100">
          <div className="flex items-center justify-center mb-6">
            <div className="p-4 rounded-full bg-gradient-to-r from-blue-500 to-cyan-600 text-white mr-4">
              <Users size={24} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Team & Infrastructure</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatCard
              title="Total Agents"
              subtitle="Current workforce"
              value={data.totalAgents}
              onUpdate={updateData}
              field="totalAgents"
              icon={Users}
              gradientFrom="from-blue-500"
              gradientTo="to-cyan-600"
              color="text-blue-600"
            />
            
            <StatCard
              title="Active Agents"
              subtitle="Currently working"
              value={data.activeAgents}
              onUpdate={updateData}
              field="activeAgents"
              icon={Target}
              gradientFrom="from-green-500"
              gradientTo="to-emerald-600"
              color="text-green-600"
            />
            
            <StatCard
              title="Inactive Agents"
              subtitle="On break/leave"
              value={data.inactiveAgents}
              onUpdate={updateData}
              field="inactiveAgents"
              icon={Users}
              gradientFrom="from-gray-400"
              gradientTo="to-gray-600"
              color="text-gray-600"
            />
            
            <StatCard
              title="Office Locations"
              subtitle="Physical presence"
              value={data.offices}
              onUpdate={updateData}
              field="offices"
              icon={Building}
              gradientFrom="from-purple-500"
              gradientTo="to-violet-600"
              color="text-purple-600"
            />
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Ratios and Days Section */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-indigo-500 to-purple-600"></div>
            <div className="p-6">
              <div className="flex items-center justify-center mb-6">
                <div className="p-3 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white mr-3">
                  <TrendingUp size={20} />
                </div>
                <h3 className="text-xl font-bold text-gray-800">Market Performance</h3>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="text-lg font-semibold text-gray-700 mb-4 text-center">
                    Price Ratio Change (%)
                  </h4>
                  <div className="space-y-3">
                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4 text-center">
                      <div className="text-xs font-medium text-indigo-700 mb-1">All Sides</div>
                      <div className="text-xs text-gray-500 mb-2">Comprehensive view</div>
                      <div className="text-xl font-bold text-indigo-600">
                        <EditableNumber
                          value={data.allSidesRatio}
                          onSave={(value) => updateData('allSidesRatio', value)}
                          suffix="%"
                          size="small"
                          field="allSidesRatio"
                          errors={errors}
                          onClearError={clearError}
                          onSetError={setError}
                          validateInput={validateInput}
                          validateBusinessLogic={validateBusinessLogic}
                          currentState={data}
                        />
                      </div>
                    </div>
                    
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 text-center">
                      <div className="text-xs font-medium text-green-700 mb-1">Buy Side 1</div>
                      <div className="text-xs text-gray-500 mb-2">Dual Included</div>
                      <div className="text-xl font-bold text-green-600">
                        <EditableNumber
                          value={data.buySideRatio1}
                          onSave={(value) => updateData('buySideRatio1', value)}
                          suffix="%"
                          size="small"
                          field="buySideRatio1"
                          errors={errors}
                          onClearError={clearError}
                          onSetError={setError}
                          validateInput={validateInput}
                          validateBusinessLogic={validateBusinessLogic}
                          currentState={data}
                        />
                      </div>
                    </div>
                    
                    <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-4 text-center">
                      <div className="text-xs font-medium text-blue-700 mb-1">Buy Side 2</div>
                      <div className="text-xs text-gray-500 mb-2">Dual Included</div>
                      <div className="text-xl font-bold text-blue-600">
                        <EditableNumber
                          value={data.buySideRatio2}
                          onSave={(value) => updateData('buySideRatio2', value)}
                          suffix="%"
                          size="small"
                          field="buySideRatio2"
                          errors={errors}
                          onClearError={clearError}
                          onSetError={setError}
                          validateInput={validateInput}
                          validateBusinessLogic={validateBusinessLogic}
                          currentState={data}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="text-lg font-semibold text-gray-700 mb-4 text-center">
                    Avg. Days on Market
                  </h4>
                  <div className="space-y-3">
                    <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-4 text-center">
                      <div className="text-xs font-medium text-orange-700 mb-1">All Sides</div>
                      <div className="text-xs text-gray-500 mb-2">List to Close</div>
                      <div className="text-xl font-bold text-orange-600">
                        <EditableNumber
                          value={data.allSidesDays}
                          onSave={(value) => updateData('allSidesDays', value)}
                          size="small"
                          field="allSidesDays"
                          errors={errors}
                          onClearError={clearError}
                          onSetError={setError}
                          validateInput={validateInput}
                          validateBusinessLogic={validateBusinessLogic}
                          currentState={data}
                        />
                      </div>
                    </div>
                    
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4 text-center">
                      <div className="text-xs font-medium text-purple-700 mb-1">Buy Side 1</div>
                      <div className="text-xs text-gray-500 mb-2">Dual Included</div>
                      <div className="text-xl font-bold text-purple-600">
                        <EditableNumber
                          value={data.buySideDays1}
                          onSave={(value) => updateData('buySideDays1', value)}
                          size="small"
                          field="buySideDays1"
                          errors={errors}
                          onClearError={clearError}
                          onSetError={setError}
                          validateInput={validateInput}
                          validateBusinessLogic={validateBusinessLogic}
                          currentState={data}
                        />
                      </div>
                    </div>
                    
                    <div className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-lg p-4 text-center">
                      <div className="text-xs font-medium text-teal-700 mb-1">Buy Side 2</div>
                      <div className="text-xs text-gray-500 mb-2">Dual Included</div>
                      <div className="text-xl font-bold text-teal-600">
                        <EditableNumber
                          value={data.buySideDays2}
                          onSave={(value) => updateData('buySideDays2', value)}
                          size="small"
                          field="buySideDays2"
                          errors={errors}
                          onClearError={clearError}
                          onSetError={setError}
                          validateInput={validateInput}
                          validateBusinessLogic={validateBusinessLogic}
                          currentState={data}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <PerformanceChart />
        </div>

        {/* Revenue Section */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-gray-100">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="p-4 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white">
                <DollarSign size={32} />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-700 mb-2">Revenue Analytics</h2>
            <div className="text-sm text-gray-600 mb-2">(8% overhead + 20% Brokerage share)</div>
            <div className="text-5xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-green-700 mb-2">
              $<EditableNumber
                value={data.totalRevenue}
                onSave={(value) => updateData('totalRevenue', value)}
                size="large"
                field="totalRevenue"
                errors={errors}
                onClearError={clearError}
                onSetError={setError}
                validateInput={validateInput}
                validateBusinessLogic={validateBusinessLogic}
                currentState={data}
              />K
            </div>
            <p className="text-gray-500">Estimated Total Organization Revenue</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatCard
              title="Monthly Sales"
              subtitle="Properties sold/month"
              value={data.monthlySales}
              onUpdate={updateData}
              field="monthlySales"
              icon={Calendar}
              gradientFrom="from-blue-500"
              gradientTo="to-indigo-600"
              color="text-blue-600"
            />
            
            <StatCard
              title="Weekly Sales"
              subtitle="Properties sold/week"
              value={data.weeklySales}
              onUpdate={updateData}
              field="weeklySales"
              icon={BarChart3}
              gradientFrom="from-green-500"
              gradientTo="to-teal-600"
              color="text-green-600"
            />
            
            <StatCard
              title="Daily Sales"
              subtitle="Properties sold/day"
              value={data.dailySales}
              onUpdate={updateData}
              field="dailySales"
              icon={Target}
              gradientFrom="from-orange-500"
              gradientTo="to-red-600"
              color="text-orange-600"
            />
            
            <StatCard
              title="Deals Per Agent"
              subtitle="Average performance"
              value={data.dealsPerAgent}
              onUpdate={updateData}
              field="dealsPerAgent"
              icon={Users}
              gradientFrom="from-purple-500"
              gradientTo="to-pink-600"
              color="text-purple-600"
            />
          </div>
        </div>

        {/* Market Rank Section */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <h2 className="text-3xl font-bold text-gray-800 text-center mb-2">Market Leadership</h2>
          <div className="text-lg text-gray-600 mb-8 text-center">Your Company's Market Position (TTM*)</div>
          <div className="flex justify-center mb-6">
            <MarketRankBadge />
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-500">*TTM = Trailing Twelve Months</p>
          </div>
        </div>

        {/* Help Section */}
        <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
          <div className="flex items-center justify-center mb-4">
            <div className="p-2 rounded-full bg-blue-500 text-white mr-3">
              <Edit2 size={16} />
            </div>
            <p className="text-blue-800 font-medium">
              Click on any number to edit it. Changes are saved automatically and reflected in real-time!
            </p>
          </div>
          
          {/* Validation Rules Info */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="bg-white/50 rounded-lg p-3">
              <h4 className="font-semibold text-blue-700 mb-2">Input Rules:</h4>
              <ul className="space-y-1 text-blue-600">
                <li>• No negative values allowed</li>
                <li>• Whole numbers for counts</li>
                <li>• Decimals for ratios/averages</li>
              </ul>
            </div>
            
            <div className="bg-white/50 rounded-lg p-3">
              <h4 className="font-semibold text-green-700 mb-2">Keyboard Shortcuts:</h4>
              <ul className="space-y-1 text-green-600">
                <li>• <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Enter</kbd> to save changes</li>
                <li>• <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Escape</kbd> to cancel editing</li>
                <li>• Click outside to save</li>
              </ul>
            </div>
            
            <div className="bg-white/50 rounded-lg p-3">
              <h4 className="font-semibold text-purple-700 mb-2">Business Logic:</h4>
              <ul className="space-y-1 text-purple-600">
                <li>• Active + Inactive ≤ Total Agents</li>
                <li>• Ratios between 0-100%</li>
                <li>• Reasonable market ranges</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Analytics = () => {
  return (
     <Layout>
        <AnalyticsProvider>
        <AnalyticsDashboard />
      </AnalyticsProvider>
     </Layout>
  
  );
};

export default Analytics;