import React, { createContext, useContext, useState } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { Edit2, Users, Building, TrendingUp, DollarSign, Award, BarChart3, Calendar, Target } from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion ,  AnimatePresence, useAnimation } from 'framer-motion';
import Layout from '../component/Layout';
import { EditableNumber } from './components/EditComponent';
import { ErrorNotification } from './components/ErrorNotification';
import { SuccessNotification } from './components/SuccessNotification';
import { validationRulesAnalytics, createValidator } from './utils/validationUtils';
import SharedStyles from './components/SharedStyles';

ChartJS.register(ArcElement, Tooltip, Legend);

// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -60 }
};

const fadeInLeft = {
  initial: { opacity: 0, x: -60 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 60 }
};

const fadeInRight = {
  initial: { opacity: 0, x: 60 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -60 }
};

const scaleIn = {
  initial: { opacity: 0, scale: 0.8 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.8 }
};

const staggerContainer = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

const cardVariants = {
  initial: { opacity: 0, y: 50, scale: 0.95 },
  animate: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 260,
      damping: 20
    }
  },
  hover: { 
    y: -8, 
    scale: 1.02,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 10
    }
  },
  tap: { scale: 0.98 }
};

const iconVariants = {
  initial: { rotate: 0, scale: 1 },
  hover: { 
    rotate: 360, 
    scale: 1.2,
    transition: {
      type: "spring",
      stiffness: 260,
      damping: 20
    }
  }
};

const numberVariants = {
  initial: { scale: 1 },
  update: { 
    scale: [1, 1.2, 1],
    transition: {
      duration: 0.3,
      times: [0, 0.5, 1]
    }
  }
};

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

// Enhanced Stats Card Component with Framer Motion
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
  const controls = useAnimation();

  const handleSave = async (newValue) => {
    // Trigger update animation
    await controls.start("update");
    onUpdate(field, newValue);
  };

  return (
    <motion.div 
      variants={cardVariants}
      initial="initial"
      animate="animate"
      whileHover="hover"
      whileTap="tap"
      className={`bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group ${hasError ? 'ring-2 ring-red-300' : ''}`}
    >
      <motion.div 
        className={`h-1 bg-gradient-to-r ${hasError ? 'from-red-500 to-red-600' : `${gradientFrom} ${gradientTo}`}`}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      />
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex-1">
            <motion.h3 
              className="text-sm font-semibold text-gray-600 mb-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {title}
            </motion.h3>
            {subtitle && (
              <motion.p 
                className="text-xs text-gray-500"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                {subtitle}
              </motion.p>
            )}
          </div>
          {Icon && (
            <motion.div 
              variants={iconVariants}
              initial="initial"
              whileHover="hover"
              className={`p-3 rounded-full bg-gradient-to-r ${hasError ? 'from-red-500 to-red-600' : `${gradientFrom} ${gradientTo}`} text-white`}
            >
              <Icon size={20} />
            </motion.div>
          )}
        </div>
        <div className={`${color} flex justify-center`}>
          <motion.div
            animate={controls}
            variants={numberVariants}
          >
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
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

const MarketRankBadge = () => {
  const { data, updateData, errors, setError, clearError } = useAnalytics();
  const hasError = errors['marketRank'];
  const controls = useAnimation();
  
  const handleSave = async (value) => {
    await controls.start("update");
    updateData('marketRank', value);
  };

  return (
    <motion.div 
      className="flex flex-col items-center"
      initial={{ opacity: 0, scale: 0.5, rotate: -180 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 20,
        delay: 0.5
      }}
    >
      <motion.div 
        className="relative group"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div 
          className={`w-40 h-40 rounded-full bg-gradient-to-br ${hasError ? 'from-red-400 via-red-500 to-red-600' : 'from-yellow-400 via-yellow-500 to-yellow-600'} flex items-center justify-center shadow-2xl group-hover:shadow-3xl transition-all duration-300`}
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        >
          <motion.div 
            className={`w-36 h-36 rounded-full bg-gradient-to-br ${hasError ? 'from-red-300 to-red-500' : 'from-yellow-300 to-yellow-500'} flex items-center justify-center shadow-inner`}
            animate={{ rotate: [0, -5, 5, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut", delay: 0.5 }}
          >
            <div className="text-center">
              <motion.div 
                className="text-sm font-semibold text-gray-700 mb-1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                RANK
              </motion.div>
              <motion.div
                animate={controls}
                variants={numberVariants}
              >
                <EditableNumber
                  value={data.marketRank}
                  onSave={handleSave}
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
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
        <motion.div 
          className="absolute -bottom-3 left-1/2 transform -translate-x-1/2"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <motion.div 
            className={`w-24 h-8 bg-gradient-to-r ${hasError ? 'from-red-700 to-red-600' : 'from-amber-700 to-amber-600'} rounded-md shadow-lg flex items-center justify-center`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
            >
              <Award className="text-yellow-200" size={16} />
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
      <motion.div 
        className="mt-4 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
      >
        <p className="text-sm font-medium text-gray-600">Market Position</p>
        <p className="text-xs text-gray-500">TTM Performance</p>
      </motion.div>
    </motion.div>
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
    <motion.div 
      className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden"
      variants={cardVariants}
      initial="initial"
      animate="animate"
      whileHover="hover"
    >
      <motion.div 
        className="h-1 bg-gradient-to-r from-purple-500 to-pink-500"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
      />
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <motion.h3 
            className="text-xl font-bold text-gray-800"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            Performance Overview
          </motion.h3>
          <motion.div 
            className="p-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white"
            variants={iconVariants}
            initial="initial"
            whileHover="hover"
          >
            <BarChart3 size={20} />
          </motion.div>
        </div>
        <motion.div 
          className="h-64"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          <Pie data={chartData} options={options} />
        </motion.div>
      </div>
    </motion.div>
  );
};

const AnalyticsDashboard = () => {
  const { data, updateData, successMessage, errorMessage, errors, setError, clearError } = useAnalytics();

  return (
    <motion.div 
      className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <AnimatePresence>
        {successMessage && <SuccessNotification successMessage={successMessage} />}
        {errorMessage && <ErrorNotification errorMessage={errorMessage} />}
      </AnimatePresence>
      <SharedStyles />
      
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div 
          className="text-center mb-8"
          variants={fadeInUp}
          initial="initial"
          animate="animate"
          transition={{ duration: 0.6 }}
        >
          <motion.h1 
            className="text-4xl font-bold text-gray-800 mb-2"
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            Analytics Dashboard
          </motion.h1>
          <motion.div 
            className="text-2xl font-semibold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            Sterling Real Estate Group
          </motion.div>
          <motion.p 
            className="text-gray-600 mt-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            Comprehensive performance analytics and market insights
          </motion.p>
        </motion.div>

        {/* Agents & Offices Section */}
        <motion.div 
          className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-gray-100"
          variants={scaleIn}
          initial="initial"
          animate="animate"
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <motion.div 
            className="flex items-center justify-center mb-6"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <motion.div 
              className="p-4 rounded-full bg-gradient-to-r from-blue-500 to-cyan-600 text-white mr-4"
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <Users size={24} />
            </motion.div>
            <h2 className="text-2xl font-bold text-gray-800">Team & Infrastructure</h2>
          </motion.div>
          
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-4 gap-6"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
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
          </motion.div>
        </motion.div>

        {/* Performance Metrics */}
        <motion.div 
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8"
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          {/* Ratios and Days Section */}
          <motion.div 
            className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
            variants={fadeInLeft}
            transition={{ duration: 0.6 }}
          >
            <motion.div 
              className="h-2 bg-gradient-to-r from-indigo-500 to-purple-600"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            />
            <div className="p-6">
              <motion.div 
                className="flex items-center justify-center mb-6"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <motion.div 
                  className="p-3 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white mr-3"
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.5 }}
                >
                  <TrendingUp size={20} />
                </motion.div>
                <h3 className="text-xl font-bold text-gray-800">Market Performance</h3>
              </motion.div>
              
              <motion.div 
                className="grid grid-cols-2 gap-6"
                variants={staggerContainer}
                initial="initial"
                animate="animate"
              >
                <motion.div variants={cardVariants}>
                  <h4 className="text-lg font-semibold text-gray-700 mb-4 text-center">
                    Price Ratio Change (%)
                  </h4>
                  <div className="space-y-3">
                    {/* Ratio cards with staggered animations */}
                    {[
                      { field: 'allSidesRatio', label: 'All Sides', desc: 'Comprehensive view', gradient: 'from-indigo-50 to-purple-50', color: 'text-indigo-600' },
                      { field: 'buySideRatio1', label: 'Buy Side 1', desc: 'Dual Included', gradient: 'from-green-50 to-emerald-50', color: 'text-green-600' },
                      { field: 'buySideRatio2', label: 'Buy Side 2', desc: 'Dual Included', gradient: 'from-blue-50 to-cyan-50', color: 'text-blue-600' }
                    ].map((item, index) => (
                      <motion.div
                        key={item.field}
                        className={`bg-gradient-to-r ${item.gradient} rounded-lg p-4 text-center`}
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + index * 0.1 }}
                        whileHover={{ scale: 1.02, y: -2 }}
                      >
                        <div className={`text-xs font-medium mb-1 ${item.color.replace('text-', 'text-').replace('-600', '-700')}`}>
                          {item.label}
                        </div>
                        <div className="text-xs text-gray-500 mb-2">{item.desc}</div>
                        <div className={`text-xl font-bold ${item.color}`}>
                          <EditableNumber
                            value={data[item.field]}
                            onSave={(value) => updateData(item.field, value)}
                            suffix="%"
                            size="small"
                            field={item.field}
                            errors={errors}
                            onClearError={clearError}
                            onSetError={setError}
                            validateInput={validateInput}
                            validateBusinessLogic={validateBusinessLogic}
                            currentState={data}
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
                
                <motion.div variants={cardVariants}>
                  <h4 className="text-lg font-semibold text-gray-700 mb-4 text-center">
                    Avg. Days on Market
                  </h4>
                  <div className="space-y-3">
                    {/* Days cards with staggered animations */}
                    {[
                      { field: 'allSidesDays', label: 'All Sides', desc: 'List to Close', gradient: 'from-orange-50 to-red-50', color: 'text-orange-600' },
                      { field: 'buySideDays1', label: 'Buy Side 1', desc: 'Dual Included', gradient: 'from-purple-50 to-pink-50', color: 'text-purple-600' },
                      { field: 'buySideDays2', label: 'Buy Side 2', desc: 'Dual Included', gradient: 'from-teal-50 to-cyan-50', color: 'text-teal-600' }
                    ].map((item, index) => (
                      <motion.div
                        key={item.field}
                        className={`bg-gradient-to-r ${item.gradient} rounded-lg p-4 text-center`}
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + index * 0.1 }}
                        whileHover={{ scale: 1.02, y: -2 }}
                      >
                        <div className={`text-xs font-medium mb-1 ${item.color.replace('text-', 'text-').replace('-600', '-700')}`}>
                          {item.label}
                        </div>
                        <div className="text-xs text-gray-500 mb-2">{item.desc}</div>
                        <div className={`text-xl font-bold ${item.color}`}>
                          <EditableNumber
                            value={data[item.field]}
                            onSave={(value) => updateData(item.field, value)}
                            size="small"
                            field={item.field}
                            errors={errors}
                            onClearError={clearError}
                            onSetError={setError}
                            validateInput={validateInput}
                            validateBusinessLogic={validateBusinessLogic}
                            currentState={data}
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>

          <motion.div variants={fadeInRight}>
            <PerformanceChart />
          </motion.div>
        </motion.div>

        {/* Revenue Section */}
        <motion.div 
          className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-gray-100"
          variants={scaleIn}
          initial="initial"
          animate="animate"
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <motion.div 
            className="text-center mb-8"
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <motion.div 
              className="flex items-center justify-center mb-4"
              whileHover={{ scale: 1.1 }}
            >
              <motion.div 
                className="p-4 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white"
                animate={{ rotate: [0, 360] }}
                transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
              >
                <DollarSign size={32} />
              </motion.div>
            </motion.div>
            <h2 className="text-2xl font-bold text-gray-700 mb-2">Revenue Analytics</h2>
            <div className="text-sm text-gray-600 mb-2">(8% overhead + 20% Brokerage share)</div>
            <motion.div 
              className="text-5xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-green-700 mb-2"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8, type: "spring", stiffness: 200 }}
            >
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
            </motion.div>
            <motion.p 
              className="text-gray-500"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              Estimated Total Organization Revenue
            </motion.p>
          </motion.div>
          
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-4 gap-6"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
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
          </motion.div>
        </motion.div>

        {/* Market Rank Section */}
        <motion.div 
          className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100"
          variants={scaleIn}
          initial="initial"
          animate="animate"
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <motion.h2 
            className="text-3xl font-bold text-gray-800 text-center mb-2"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            Market Leadership
          </motion.h2>
          <motion.div 
            className="text-lg text-gray-600 mb-8 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
          >
            Your Company's Market Position (TTM*)
          </motion.div>
          <div className="flex justify-center mb-6">
            <MarketRankBadge />
          </div>
          <motion.div 
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4 }}
          >
            <p className="text-sm text-gray-500">*TTM = Trailing Twelve Months</p>
          </motion.div>
        </motion.div>

        {/* Help Section */}
        <motion.div 
          className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100"
          variants={fadeInUp}
          initial="initial"
          animate="animate"
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <motion.div 
            className="flex items-center justify-center mb-4"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
          >
            <motion.div 
              className="p-2 rounded-full bg-blue-500 text-white mr-3"
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <Edit2 size={16} />
            </motion.div>
            <p className="text-blue-800 font-medium">
              Click on any number to edit it. Changes are saved automatically and reflected in real-time!
            </p>
          </motion.div>
          
          {/* Validation Rules Info */}
          <motion.div 
            className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            {[
              {
                title: "Input Rules:",
                color: "blue",
                items: ["• No negative values allowed", "• Whole numbers for counts", "• Decimals for ratios/averages"]
              },
              {
                title: "Keyboard Shortcuts:",
                color: "green", 
                items: [
                  "• Enter to save changes",
                  "• Escape to cancel editing",
                  "• Click outside to save"
                ]
              },
              {
                title: "Business Logic:",
                color: "purple",
                items: ["• Active + Inactive ≤ Total Agents", "• Ratios between 0-100%", "• Reasonable market ranges"]
              }
            ].map((section, index) => (
              <motion.div
                key={section.title}
                className="bg-white/50 rounded-lg p-3"
                variants={cardVariants}
                transition={{ delay: 1.2 + index * 0.1 }}
                whileHover={{ y: -2, scale: 1.02 }}
              >
                <h4 className={`font-semibold text-${section.color}-700 mb-2`}>{section.title}</h4>
                <ul className={`space-y-1 text-${section.color}-600`}>
                  {section.items.map((item, itemIndex) => (
                    <motion.li
                      key={itemIndex}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.4 + index * 0.1 + itemIndex * 0.05 }}
                    >
                      {item}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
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