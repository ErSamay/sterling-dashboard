import React, { createContext, useContext, useReducer, useRef, useEffect } from 'react';
import * as Chart from 'chart.js/auto';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Home, Users, DollarSign, Target, Activity, Edit2 } from 'lucide-react';
import Layout from '../component/Layout';
import { EditableNumber, SuccessNotification, ErrorNotification, createValidator, SharedStyles } from '../component/SharedComponents';

const DashboardContext = createContext();

const initialState = {
  closedDeals: {
    totalValue: 69000000,
    count: 142,
    sellSide: 67,
    dualSide: 38,
    buySide: 37
  },
  pending: {
    totalValue: 103000000,
    sellSide: 78,
    dual: 28,
    buySide: 19
  },
  active: {
    totalValue: 46000000,
    count: 71
  },
  priceRange: {
    min: 100000,
    max: 1700000
  },
  avgSoldPrice: 517000,
  topAgents: [
    { name: 'Olivia Chen', volume: 6800000, deals: 18, color: '#60A5FA' },
    { name: 'Laura A. Barton', volume: 5150000, deals: 12, color: '#34D399' },
    { name: 'Barry Laborde', volume: 4900000, deals: 15, color: '#FBBF24' },
    { name: 'Barbara Cooper', volume: 4200000, deals: 11, color: '#F87171' },
    { name: 'Sarah Takemoto', volume: 3800000, deals: 9, color: '#A78BFA' },
    { name: 'Daniel Martin', volume: 3500000, deals: 8, color: '#FB7185' },
    { name: 'Others', volume: 15650000, deals: 42, color: '#94A3B8' }
  ],
  errors: {},
  successMessage: '',
  errorMessage: ''
};

// Validation rules for different field types
const validationRules = {
  totalValue: { min: 0, max: 999999999, type: 'integer', message: 'Total value must be between $0 and $999,999,999' },
  count: { min: 0, max: 100000, type: 'integer', message: 'Count must be between 0 and 100,000' },
  sellSide: { min: 0, max: 10000, type: 'integer', message: 'Sell side deals must be between 0 and 10,000' },
  dualSide: { min: 0, max: 10000, type: 'integer', message: 'Dual side deals must be between 0 and 10,000' },
  buySide: { min: 0, max: 10000, type: 'integer', message: 'Buy side deals must be between 0 and 10,000' },
  dual: { min: 0, max: 10000, type: 'integer', message: 'Dual deals must be between 0 and 10,000' },
  min: { min: 0, max: 50000000, type: 'integer', message: 'Minimum price must be between $0 and $50,000,000' },
  max: { min: 0, max: 100000000, type: 'integer', message: 'Maximum price must be between $0 and $100,000,000' },
  avgSoldPrice: { min: 0, max: 50000000, type: 'integer', message: 'Average price must be between $0 and $50,000,000' }
};

const { validateInput } = createValidator(validationRules);

// Business logic validation
const validateBusinessLogic = (field, value, currentState, section) => {
  if (section === 'closedDeals') {
    if (field === 'sellSide' || field === 'dualSide' || field === 'buySide') {
      const totalCount = currentState.closedDeals.count;
      const others = ['sellSide', 'dualSide', 'buySide'].reduce((sum, key) => {
        return sum + (key === field ? value : currentState.closedDeals[key]);
      }, 0);
      
      if (others > totalCount) {
        return { isValid: false, message: 'Sum of sell side, dual side, and buy side deals cannot exceed total count' };
      }
    }
    
    if (field === 'count') {
      const totalDeals = currentState.closedDeals.sellSide + currentState.closedDeals.dualSide + currentState.closedDeals.buySide;
      if (value < totalDeals) {
        return { isValid: false, message: 'Total count cannot be less than sum of individual deal types' };
      }
    }
  }

  if (section === 'priceRange') {
    if (field === 'min' && value >= currentState.priceRange.max) {
      return { isValid: false, message: 'Minimum price must be less than maximum price' };
    }
    if (field === 'max' && value <= currentState.priceRange.min) {
      return { isValid: false, message: 'Maximum price must be greater than minimum price' };
    }
  }

  return { isValid: true };
};

function dashboardReducer(state, action) {
  switch (action.type) {
    case 'UPDATE_CLOSED_DEALS':
      return { 
        ...state, 
        closedDeals: { ...state.closedDeals, ...action.payload },
        errors: { ...state.errors, [action.field]: null },
        successMessage: `${action.field} updated successfully!`,
        errorMessage: ''
      };
    case 'UPDATE_PENDING':
      return { 
        ...state, 
        pending: { ...state.pending, ...action.payload },
        errors: { ...state.errors, [action.field]: null },
        successMessage: `${action.field} updated successfully!`,
        errorMessage: ''
      };
    case 'UPDATE_ACTIVE':
      return { 
        ...state, 
        active: { ...state.active, ...action.payload },
        errors: { ...state.errors, [action.field]: null },
        successMessage: `${action.field} updated successfully!`,
        errorMessage: ''
      };
    case 'UPDATE_PRICE_RANGE':
      return { 
        ...state, 
        priceRange: { ...state.priceRange, ...action.payload },
        errors: { ...state.errors, [action.field]: null },
        successMessage: `${action.field} updated successfully!`,
        errorMessage: ''
      };
    case 'UPDATE_AVG_PRICE':
      return { 
        ...state, 
        avgSoldPrice: action.payload,
        errors: { ...state.errors, avgSoldPrice: null },
        successMessage: 'Average price updated successfully!',
        errorMessage: ''
      };
    case 'UPDATE_AGENT':
      { const updatedAgents = state.topAgents.map(agent =>
        agent.name === action.payload.name ? { ...agent, ...action.payload } : agent
      );
      return { 
        ...state, 
        topAgents: updatedAgents,
        successMessage: 'Agent data updated successfully!',
        errorMessage: ''
      }; }
    case 'SET_ERROR':
      return {
        ...state,
        errors: { ...state.errors, [action.field]: action.message },
        errorMessage: action.message,
        successMessage: ''
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        errors: { ...state.errors, [action.field]: null }
      };
    case 'CLEAR_SUCCESS':
      return {
        ...state,
        successMessage: ''
      };
    case 'CLEAR_ERROR_MESSAGE':
      return {
        ...state,
        errorMessage: ''
      };
    default:
      return state;
  }
}

function DashboardProvider({ children }) {
  const [state, dispatch] = useReducer(dashboardReducer, initialState);
  
  // Auto-clear success messages
  useEffect(() => {
    if (state.successMessage) {
      const timer = setTimeout(() => {
        dispatch({ type: 'CLEAR_SUCCESS' });
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [state.successMessage]);

  // Auto-clear error messages
  useEffect(() => {
    if (state.errorMessage) {
      const timer = setTimeout(() => {
        dispatch({ type: 'CLEAR_ERROR_MESSAGE' });
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [state.errorMessage]);

  return (
    <DashboardContext.Provider value={{ state, dispatch }}>
      {children}
    </DashboardContext.Provider>
  );
}

function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within DashboardProvider');
  }
  return context;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { 
      duration: 0.6,
      type: "spring",
      stiffness: 100,
      damping: 15
    }
  },
  hover: { 
    y: -5,
    scale: 1.02,
    transition: { duration: 0.2 }
  }
};

const iconVariants = {
  hidden: { scale: 0, rotate: -180 },
  visible: { 
    scale: 1, 
    rotate: 0,
    transition: { 
      delay: 0.3,
      type: "spring",
      stiffness: 200
    }
  },
  hover: {
    scale: 1.1,
    rotate: 5,
    transition: { duration: 0.2 }
  }
};

const fadeInUpVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.8 }
  }
};

const slideInLeftVariants = {
  hidden: { opacity: 0, x: -50 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: { duration: 0.6 }
  }
};

const slideInRightVariants = {
  hidden: { opacity: 0, x: 50 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: { duration: 0.6 }
  }
};

// Enhanced Stats Card Component with animations
const StatCard = ({ 
  title, 
  subtitle, 
  value, 
  onChange, 
  field, 
  section = '',
  prefix = '', 
  suffix = '', 
  size = 'medium', 
  color = 'text-gray-800',
  icon: Icon,
  gradientFrom = 'from-blue-500',
  gradientTo = 'to-purple-600'
}) => {
  const { state, dispatch } = useDashboard();
  const hasError = state.errors[field];

  const handleSave = (newValue) => {
    onChange(field, newValue);
  };

  const handleClearError = (fieldName) => {
    dispatch({ type: 'CLEAR_ERROR', field: fieldName });
  };

  const handleSetError = (fieldName, message) => {
    dispatch({ type: 'SET_ERROR', field: fieldName, message });
  };

  return (
    <motion.div 
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      className={`bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group ${hasError ? 'ring-2 ring-red-300' : ''}`}
    >
      <motion.div 
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className={`h-1 bg-gradient-to-r ${hasError ? 'from-red-500 to-red-600' : `${gradientFrom} ${gradientTo}`}`}
      ></motion.div>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex-1">
            <motion.h3 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-sm font-semibold text-gray-600 mb-1"
            >
              {title}
            </motion.h3>
            {subtitle && (
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-xs text-gray-500"
              >
                {subtitle}
              </motion.p>
            )}
          </div>
          {Icon && (
            <motion.div 
              variants={iconVariants}
              initial="hidden"
              animate="visible"
              whileHover="hover"
              className={`p-3 rounded-full bg-gradient-to-r ${hasError ? 'from-red-500 to-red-600' : `${gradientFrom} ${gradientTo}`} text-white group-hover:scale-110 transition-transform duration-300`}
            >
              <Icon size={20} />
            </motion.div>
          )}
        </div>
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className={`${color} flex justify-center`}
        >
          <EditableNumber 
            value={value}
            onSave={handleSave}
            prefix={prefix}
            suffix={suffix}
            size={size}
            className={color}
            field={field}
            errors={state.errors}
            onClearError={handleClearError}
            onSetError={handleSetError}
            validateInput={validateInput}
            validateBusinessLogic={validateBusinessLogic}
            currentState={state}
            section={section}
          />
        </motion.div>
      </div>
    </motion.div>
  );
};

function VolumeChart() {
  const { state } = useDashboard();
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    const ctx = chartRef.current.getContext('2d');
    
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const { sellSide, dualSide, buySide } = state.closedDeals;
    const sellValue = Math.round((sellSide / state.closedDeals.count) * state.closedDeals.totalValue);
    const dualValue = Math.round((dualSide / state.closedDeals.count) * state.closedDeals.totalValue);
    const buyValue = Math.round((buySide / state.closedDeals.count) * state.closedDeals.totalValue);

    chartInstance.current = new Chart.Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['Sell Side', 'Dual Side', 'Buy Side'],
        datasets: [{
          data: [sellValue, dualValue, buyValue],
          backgroundColor: ['#10B981', '#8B5CF6', '#F59E0B'],
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const total = sellValue + dualValue + buyValue;
                const percentage = ((context.parsed / total) * 100).toFixed(1);
                return `${context.label}: $${(context.parsed / 1000000).toFixed(1)}M (${percentage}%)`;
              }
            }
          }
        },
        animation: {
          animateRotate: true,
          animateScale: true,
          duration: 2000,
          easing: 'easeOutQuart'
        }
      }
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [state.closedDeals]);

  return <canvas ref={chartRef} width={200} height={200}></canvas>;
}

function AgentsChart() {
  const { state } = useDashboard();
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    const ctx = chartRef.current.getContext('2d');
    
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    chartInstance.current = new Chart.Chart(ctx, {
      type: 'pie',
      data: {
        labels: state.topAgents.map(agent => agent.name),
        datasets: [{
          data: state.topAgents.map(agent => agent.volume),
          backgroundColor: state.topAgents.map(agent => agent.color),
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const agent = state.topAgents[context.dataIndex];
                return `${context.label}: $${(context.parsed / 1000000).toFixed(1)}M (${agent.deals} deals)`;
              }
            }
          }
        },
        animation: {
          animateRotate: true,
          animateScale: true,
          duration: 2000,
          easing: 'easeOutQuart'
        }
      }
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [state.topAgents]);

  return <canvas ref={chartRef} width={200} height={200}></canvas>;
}

function DashboardMain() {
  const { state, dispatch } = useDashboard();

  const updateClosedDeals = (field, value) => {
    dispatch({
      type: 'UPDATE_CLOSED_DEALS',
      payload: { [field]: value },
      field
    });
  };

  const updatePending = (field, value) => {
    dispatch({
      type: 'UPDATE_PENDING',
      payload: { [field]: value },
      field
    });
  };

  const updateActive = (field, value) => {
    dispatch({
      type: 'UPDATE_ACTIVE',
      payload: { [field]: value },
      field
    });
  };

  const updatePriceRange = (field, value) => {
    dispatch({
      type: 'UPDATE_PRICE_RANGE',
      payload: { [field]: value },
      field
    });
  };

  const updateAvgPrice = (field, value) => {
    dispatch({
      type: 'UPDATE_AVG_PRICE',
      payload: value
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6"
    >
      <SuccessNotification successMessage={state.successMessage} />
      <ErrorNotification errorMessage={state.errorMessage} />
      <SharedStyles />
      
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div 
          variants={fadeInUpVariants}
          initial="hidden"
          animate="visible"
          className="text-center mb-8"
        >
          <motion.h1 
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
            className="text-4xl font-bold text-gray-800 mb-2"
          >
            Brokerage Dashboard
          </motion.h1>
          <motion.div 
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-2xl font-semibold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent"
          >
            Sterling Real Estate Group
          </motion.div>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-gray-600 mt-2"
          >
            Real-time performance analytics and insights
          </motion.p>
        </motion.div>

        {/* Main Closed Deals Card */}
        <motion.div 
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-gray-100"
        >
          <div className="text-center mb-8">
            <motion.div 
              variants={iconVariants}
              initial="hidden"
              animate="visible"
              className="flex items-center justify-center mb-4"
            >
              <div className="p-4 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white">
                <DollarSign size={32} />
              </div>
            </motion.div>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-2xl font-bold text-gray-700 mb-2"
            >
              Total Closed Deals Value
            </motion.h2>
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="text-5xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-green-700 mb-2"
            >
              <EditableNumber
                value={state.closedDeals.totalValue}
                onSave={(value) => updateClosedDeals('totalValue', value)}
                prefix="$"
                size="large"
                field="totalValue"
                errors={state.errors}
                onClearError={(field) => dispatch({ type: 'CLEAR_ERROR', field })}
                onSetError={(field, message) => dispatch({ type: 'SET_ERROR', field, message })}
                validateInput={validateInput}
                validateBusinessLogic={validateBusinessLogic}
                currentState={state}
                section="closedDeals"
              />
            </motion.div>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-gray-500 text-lg"
            >
              100% allocated to Primary Agent
            </motion.p>
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-4 gap-6"
          >
            <StatCard
              title="Sell Side Deals"
              value={state.closedDeals.sellSide}
              onChange={updateClosedDeals}
              field="sellSide"
              section="closedDeals"
              icon={Home}
              gradientFrom="from-green-500"
              gradientTo="to-emerald-600"
              color="text-green-600"
            />
            
            <StatCard
              title="Dual Side Deals"
              value={state.closedDeals.dualSide}
              onChange={updateClosedDeals}
              field="dualSide"
              section="closedDeals"
              icon={Target}
              gradientFrom="from-purple-500"
              gradientTo="to-violet-600"
              color="text-purple-600"
            />
            
            <StatCard
              title="Buy Side Deals"
              value={state.closedDeals.buySide}
              onChange={updateClosedDeals}
              field="buySide"
              section="closedDeals"
              icon={Users}
              gradientFrom="from-blue-500"
              gradientTo="to-cyan-600"
              color="text-blue-600"
            />
            
            <StatCard
              title="Total Closed"
              subtitle="Completed Transactions"
              value={state.closedDeals.count}
              onChange={updateClosedDeals}
              field="count"
              section="closedDeals"
              icon={Activity}
              gradientFrom="from-orange-500"
              gradientTo="to-red-600"
              color="text-orange-600"
            />
          </motion.div>
        </motion.div>

        {/* Pending and Active Cards */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8"
        >
          <motion.div 
            variants={slideInLeftVariants}
            className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
          >
            <motion.div 
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="h-2 bg-gradient-to-r from-yellow-400 to-orange-500"
            ></motion.div>
            <div className="p-6">
              <div className="text-center mb-6">
                <motion.div 
                  variants={iconVariants}
                  initial="hidden"
                  animate="visible"
                  className="flex items-center justify-center mb-4"
                >
                  <div className="p-3 rounded-full bg-gradient-to-r from-yellow-500 to-orange-600 text-white">
                    <TrendingUp size={24} />
                  </div>
                </motion.div>
                <motion.h3 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="text-xl font-bold text-gray-700 mb-2"
                >
                  Pending Deals
                </motion.h3>
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.6 }}
                  className="text-3xl font-bold text-orange-600 mb-2"
                >
                  <EditableNumber
                    value={state.pending.totalValue}
                    onSave={(value) => updatePending('totalValue', value)}
                    prefix="$"
                    size="medium"
                    field="totalValue"
                    errors={state.errors}
                    onClearError={(field) => dispatch({ type: 'CLEAR_ERROR', field })}
                    onSetError={(field, message) => dispatch({ type: 'SET_ERROR', field, message })}
                    validateInput={validateInput}
                    validateBusinessLogic={validateBusinessLogic}
                    currentState={state}
                    section="pending"
                  />
                </motion.div>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                  className="text-gray-500"
                >
                  Primary Agent Allocation
                </motion.p>
              </div>
              
              <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-3 gap-4"
              >
                <motion.div variants={cardVariants} className="text-center p-3 rounded-lg bg-green-50">
                  <div className="text-sm font-medium text-green-700 mb-1">Sell Side</div>
                  <div className="text-xl font-bold text-green-600">
                    <EditableNumber
                      value={state.pending.sellSide}
                      onSave={(value) => updatePending('sellSide', value)}
                      size="small"
                      field="sellSide"
                      errors={state.errors}
                      onClearError={(field) => dispatch({ type: 'CLEAR_ERROR', field })}
                      onSetError={(field, message) => dispatch({ type: 'SET_ERROR', field, message })}
                      validateInput={validateInput}
                      validateBusinessLogic={validateBusinessLogic}
                      currentState={state}
                      section="pending"
                    />
                  </div>
                </motion.div>
                <motion.div variants={cardVariants} className="text-center p-3 rounded-lg bg-purple-50">
                  <div className="text-sm font-medium text-purple-700 mb-1">Dual</div>
                  <div className="text-xl font-bold text-purple-600">
                    <EditableNumber
                      value={state.pending.dual}
                      onSave={(value) => updatePending('dual', value)}
                      size="small"
                      field="dual"
                      errors={state.errors}
                      onClearError={(field) => dispatch({ type: 'CLEAR_ERROR', field })}
                      onSetError={(field, message) => dispatch({ type: 'SET_ERROR', field, message })}
                      validateInput={validateInput}
                      validateBusinessLogic={validateBusinessLogic}
                      currentState={state}
                      section="pending"
                    />
                  </div>
                </motion.div>
                <motion.div variants={cardVariants} className="text-center p-3 rounded-lg bg-blue-50">
                  <div className="text-sm font-medium text-blue-700 mb-1">Buy Side</div>
                  <div className="text-xl font-bold text-blue-600">
                    <EditableNumber
                      value={state.pending.buySide}
                      onSave={(value) => updatePending('buySide', value)}
                      size="small"
                      field="buySide"
                      errors={state.errors}
                      onClearError={(field) => dispatch({ type: 'CLEAR_ERROR', field })}
                      onSetError={(field, message) => dispatch({ type: 'SET_ERROR', field, message })}
                      validateInput={validateInput}
                      validateBusinessLogic={validateBusinessLogic}
                      currentState={state}
                      section="pending"
                    />
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>

          <motion.div 
            variants={slideInRightVariants}
            className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
          >
            <motion.div 
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.7, duration: 0.8 }}
              className="h-2 bg-gradient-to-r from-blue-400 to-purple-500"
            ></motion.div>
            <div className="p-6">
              <div className="text-center mb-6">
                <motion.div 
                  variants={iconVariants}
                  initial="hidden"
                  animate="visible"
                  className="flex items-center justify-center mb-4"
                >
                  <div className="p-3 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                    <Activity size={24} />
                  </div>
                </motion.div>
                <motion.h3 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="text-xl font-bold text-gray-700 mb-2"
                >
                  Active Listings
                </motion.h3>
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 1, duration: 0.6 }}
                  className="text-3xl font-bold text-blue-600 mb-2"
                >
                  <EditableNumber
                    value={state.active.totalValue}
                    onSave={(value) => updateActive('totalValue', value)}
                    prefix="$"
                    size="medium"
                    field="totalValue"
                    errors={state.errors}
                    onClearError={(field) => dispatch({ type: 'CLEAR_ERROR', field })}
                    onSetError={(field, message) => dispatch({ type: 'SET_ERROR', field, message })}
                    validateInput={validateInput}
                    validateBusinessLogic={validateBusinessLogic}
                    currentState={state}
                    section="active"
                  />
                </motion.div>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2 }}
                  className="text-gray-500 mb-6"
                >
                  Primary Agent Allocation
                </motion.p>
                
                <motion.div 
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 1.4, duration: 0.6 }}
                  className="bg-blue-50 rounded-lg p-4"
                >
                  <div className="text-sm font-medium text-blue-700 mb-2">Total Active Count</div>
                  <div className="text-4xl font-bold text-blue-600">
                    <EditableNumber
                      value={state.active.count}
                      onSave={(value) => updateActive('count', value)}
                      size="large"
                      field="count"
                      errors={state.errors}
                      onClearError={(field) => dispatch({ type: 'CLEAR_ERROR', field })}
                      onSetError={(field, message) => dispatch({ type: 'SET_ERROR', field, message })}
                      validateInput={validateInput}
                      validateBusinessLogic={validateBusinessLogic}
                      currentState={state}
                      section="active"
                    />
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Price Range and Avg Price */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8"
        >
          <StatCard
            title="Price Range (Min)"
            subtitle="Market Range Analysis"
            value={state.priceRange.min}
            onChange={updatePriceRange}
            field="min"
            section="priceRange"
            prefix="$"
            size="medium"
            icon={TrendingUp}
            gradientFrom="from-indigo-500"
            gradientTo="to-purple-600"
            color="text-indigo-600"
          />

          <StatCard
            title="Average Sold Price"
            subtitle="Market Performance"
            value={state.avgSoldPrice}
            onChange={updateAvgPrice}
            field="avgSoldPrice"
            prefix="$"
            size="medium"
            icon={DollarSign}
            gradientFrom="from-green-500"
            gradientTo="to-teal-600"
            color="text-green-600"
          />
        </motion.div>

        {/* Charts Section */}
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100"
        >
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="text-3xl font-bold text-gray-800 text-center mb-8"
          >
            Performance Analytics
          </motion.h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Volume Chart */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.4, duration: 0.6 }}
              className="text-center"
            >
              <motion.h3 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.6 }}
                className="text-xl font-bold text-gray-700 mb-6"
              >
                Volume Distribution by Deal Type
              </motion.h3>
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 1.8, duration: 0.8 }}
                className="h-64 flex items-center justify-center mb-6"
              >
                <VolumeChart />
              </motion.div>
              <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="space-y-2"
              >
                {[
                  { label: 'Sell Side', color: '#10B981' },
                  { label: 'Dual Side', color: '#8B5CF6' },
                  { label: 'Buy Side', color: '#F59E0B' }
                ].map((item, index) => (
                  <motion.div 
                    key={item.label}
                    variants={{
                      hidden: { opacity: 0, x: -20 },
                      visible: { 
                        opacity: 1, 
                        x: 0,
                        transition: { delay: 0.1 * index }
                      }
                    }}
                    className="flex items-center justify-center"
                  >
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 2 + (0.1 * index), type: "spring" }}
                      className="w-4 h-4 rounded-full mr-3"
                      style={{ backgroundColor: item.color }}
                    ></motion.div>
                    <span className="text-gray-700 font-medium">{item.label}</span>
                  </motion.div>
                ))}
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.5 }}
                className="mt-6 bg-gray-50 rounded-lg p-4"
              >
                <p className="text-lg font-bold text-gray-700">Total Closed Deals: {state.closedDeals.count}</p>
              </motion.div>
            </motion.div>

            {/* Agents Chart */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.6, duration: 0.6 }}
              className="text-center"
            >
              <motion.h3 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.8 }}
                className="text-xl font-bold text-gray-700 mb-6"
              >
                Top Agents by Volume
              </motion.h3>
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 2, duration: 0.8 }}
                className="h-64 flex items-center justify-center mb-6"
              >
                <AgentsChart />
              </motion.div>
              <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="text-left space-y-2"
              >
                {state.topAgents.slice(0, 6).map((agent, index) => (
                  <motion.div 
                    key={agent.name}
                    variants={{
                      hidden: { opacity: 0, x: 20 },
                      visible: { 
                        opacity: 1, 
                        x: 0,
                        transition: { delay: 0.1 * index }
                      }
                    }}
                    whileHover={{ 
                      x: 5, 
                      backgroundColor: "rgba(249, 250, 251, 1)",
                      transition: { duration: 0.2 }
                    }}
                    className="flex justify-between items-center p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center">
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 2.2 + (0.1 * index), type: "spring" }}
                        className="w-4 h-4 rounded-full mr-3"
                        style={{ backgroundColor: agent.color }}
                      ></motion.div>
                      <span className="font-medium text-gray-700">{agent.name}</span>
                    </div>
                    <div className="text-right">
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 2.4 + (0.1 * index) }}
                        className="font-bold text-gray-800"
                      >
                        ${(agent.volume / 1000000).toFixed(1)}M
                      </motion.div>
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 2.6 + (0.1 * index) }}
                        className="text-sm text-gray-500"
                      >
                        {agent.deals} deals
                      </motion.div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </div>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3 }}
            className="text-center text-gray-500 text-sm mt-8"
          >
            Data updated in real-time
          </motion.p>
        </motion.div>

        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.8 }}
          className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100"
        >
          <div className="flex items-center justify-center mb-4">
            <motion.div 
              initial={{ rotate: -180, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ delay: 2, type: "spring" }}
              className="p-2 rounded-full bg-blue-500 text-white mr-3"
            >
              <Edit2 size={16} />
            </motion.div>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.2 }}
              className="text-blue-800 font-medium"
            >
              Click on any number to edit it. Changes are validated and saved automatically!
            </motion.p>
          </div>
          
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm"
          >
            <motion.div variants={cardVariants} className="bg-white/50 rounded-lg p-3">
              <h4 className="font-semibold text-blue-700 mb-2">Input Rules:</h4>
              <ul className="space-y-1 text-blue-600">
                <li>• No negative values allowed</li>
                <li>• Whole numbers only</li>
                <li>• Reasonable business ranges</li>
              </ul>
            </motion.div>
            
            <motion.div variants={cardVariants} className="bg-white/50 rounded-lg p-3">
              <h4 className="font-semibold text-green-700 mb-2">Keyboard Shortcuts:</h4>
              <ul className="space-y-1 text-green-600">
                <li>• <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Enter</kbd> to save changes</li>
                <li>• <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Escape</kbd> to cancel editing</li>
                <li>• Click outside to save</li>
              </ul>
            </motion.div>
            
            <motion.div variants={cardVariants} className="bg-white/50 rounded-lg p-3">
              <h4 className="font-semibold text-purple-700 mb-2">Business Logic:</h4>
              <ul className="space-y-1 text-purple-600">
                <li>• Deal types sum ≤ Total count</li>
                <li>• Min price &lt; Max price</li>
                <li>• Realistic market values</li>
              </ul>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}

const Dashboard = () => {
  return (
    <Layout>
      <DashboardProvider>
        <DashboardMain />
      </DashboardProvider>
    </Layout>
  );
};

export default Dashboard;