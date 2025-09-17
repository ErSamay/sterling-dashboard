import React, { createContext, useContext, useState } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../component/Layout';
import { EditableNumber } from './components/EditComponent';
import { ErrorNotification } from './components/ErrorNotification';
import { SuccessNotification } from './components/SuccessNotification';
import { validationRulesMarketAnalytics, createValidator } from './utils/validationUtils';
import SharedStyles from './components/SharedStyles';

ChartJS.register(ArcElement, Tooltip, Legend);

// Custom plugin for permanent labels
const permanentLabelsPlugin = {
  id: 'permanentLabels',
  afterDatasetsDraw: function(chart) {
    const ctx = chart.ctx;
    if (!ctx) return;
    
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'white';
    ctx.font = 'bold 12px Arial';
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.lineWidth = 3;

    chart.data.datasets.forEach((dataset, datasetIndex) => {
      const meta = chart.getDatasetMeta(datasetIndex);
      if (!meta || !meta.data) return;
      
      const total = dataset.data.reduce((sum, value) => sum + value, 0);
      
      meta.data.forEach((element, index) => {
        if (!element) return;
        
        const data = dataset.data[index];
        const percentage = ((data / total) * 100).toFixed(0);
        
        // Get the center point of the arc
        const centerPoint = element.getCenterPoint();
        
        // Add stroke for better visibility
        ctx.strokeText(`${data.toLocaleString()}`, centerPoint.x, centerPoint.y - 8);
        ctx.strokeText(`(${percentage}%)`, centerPoint.x, centerPoint.y + 8);
        
        // Draw the white text
        ctx.fillText(`${data.toLocaleString()}`, centerPoint.x, centerPoint.y - 8);
        ctx.fillText(`(${percentage}%)`, centerPoint.x, centerPoint.y + 8);
      });
    });
    
    ctx.restore();
  }
};

ChartJS.register(permanentLabelsPlugin);

const MarketDataContext = createContext();

const useMarketData = () => {
  const context = useContext(MarketDataContext);
  if (!context) {
    throw new Error('useMarketData must be used within a MarketDataProvider');
  }
  return context;
};

const MarketDataProvider = ({ children }) => {
  const [marketData, setMarketData] = useState({
    avgListingPrice: 379,
    activeAgents: 2504,
    closed: 6573,
    pending: 3215,
    active: 3606,
    propertyPriceMedian: 138000,
    avgDaysPendingToClosed: 71,
    grossIncome: 245000000,
    multipleAgentSeller: 14,
    multipleAgentBuyer: 6,
    duel: 14,
    singleAgentSeller: 86,
    singleAgentBuyer: 94,
    cancelled: 805,
    expire: 1600
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const updateField = (field, value) => {
    // Clear any existing errors for this field
    setErrors(prev => ({
      ...prev,
      [field]: null
    }));

    setMarketData(prev => ({
      ...prev,
      [field]: value
    }));

    // Show success message
    setSuccessMessage(`${field} updated successfully!`);
    setTimeout(() => setSuccessMessage(''), 2000);
  };

  const setError = (field, message) => {
    setErrors(prev => ({
      ...prev,
      [field]: message
    }));

    // Show error notification
    setErrorMessage(message);
    setTimeout(() => setErrorMessage(''), 4000);
  };

  const clearError = (field) => {
    setErrors(prev => ({
      ...prev,
      [field]: null
    }));
  };

  return (
    <MarketDataContext.Provider value={{ 
      marketData, 
      updateField, 
      errors, 
      setError, 
      clearError, 
      successMessage, 
      errorMessage 
    }}>
      {children}
    </MarketDataContext.Provider>
  );
};

const { validateInput } = createValidator(validationRulesMarketAnalytics);

// Business logic validation
const validateBusinessLogic = (field, value, currentData) => {
  // Check percentage fields total
  const percentageFields = ['multipleAgentSeller', 'multipleAgentBuyer', 'duel', 'singleAgentSeller', 'singleAgentBuyer'];
  
  if (percentageFields.includes(field)) {
    // For seller side: multipleAgentSeller + singleAgentSeller + duel should be reasonable
    if (field === 'multipleAgentSeller' || field === 'singleAgentSeller') {
      const otherField = field === 'multipleAgentSeller' ? 'singleAgentSeller' : 'multipleAgentSeller';
      const total = value + currentData[otherField] + currentData.duel;
      if (total > 100) {
        return { isValid: false, message: 'Seller-side percentages (Multiple + Single + Dual) cannot exceed 100%' };
      }
    }
    
    // For buyer side: multipleAgentBuyer + singleAgentBuyer + duel should be reasonable
    if (field === 'multipleAgentBuyer' || field === 'singleAgentBuyer') {
      const otherField = field === 'multipleAgentBuyer' ? 'singleAgentBuyer' : 'multipleAgentBuyer';
      const total = value + currentData[otherField] + currentData.duel;
      if (total > 100) {
        return { isValid: false, message: 'Buyer-side percentages (Multiple + Single + Dual) cannot exceed 100%' };
      }
    }
  }

  // Check if active agents is reasonable compared to total deals
  if (field === 'activeAgents') {
    const totalDeals = currentData.closed + currentData.pending + currentData.active + currentData.cancelled + currentData.expire;
    if (value > 0 && totalDeals / value > 1000) {
      return { isValid: false, message: 'Number of active agents seems too low for the total volume of deals' };
    }
  }

  return { isValid: true };
};

// Animation variants
const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.5 }
  },
  hover: { 
    scale: 1.02,
    transition: { duration: 0.2 }
  }
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const slideInVariants = {
  hidden: { x: -30, opacity: 0 },
  visible: { 
    x: 0, 
    opacity: 1,
    transition: { duration: 0.6 }
  }
};

// Stats Card Component with Framer Motion
const StatCard = ({ title, subtitle, value, onChange, field, prefix = '', suffix = '', size = 'medium', color = 'text-gray-800' }) => {
  const { errors, setError, clearError, marketData } = useMarketData();
  const hasError = errors[field];

  const handleSave = (newValue) => {
    onChange(field, newValue);
  };

  return (
    <motion.div 
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      className={`text-center p-4 rounded-lg hover:bg-gray-50 transition-colors ${hasError ? 'bg-red-50/30 border border-red-200' : ''}`}
    >
      <motion.h2 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-sm font-semibold text-gray-600 mb-1"
      >
        {title}
      </motion.h2>
      {subtitle && (
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-xs text-gray-500 mb-2"
        >
          {subtitle}
        </motion.p>
      )}
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.4 }}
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
          errors={errors}
          onClearError={clearError}
          onSetError={setError}
          validateInput={validateInput}
          validateBusinessLogic={validateBusinessLogic}
          currentState={marketData}
        />
      </motion.div>
    </motion.div>
  );
};

// Main Dashboard Component
const MarketAnalyticsDashboard = () => {
  const { marketData, updateField, successMessage, errorMessage, errors, setError, clearError } = useMarketData();

  // Calculate total listings for chart
  const totalListings = marketData.closed + marketData.pending + marketData.active + marketData.cancelled + marketData.expire;

  // Chart data with permanent labels
  const chartData = {
    labels: ['Closed', 'Active', 'Pending', 'Expire', 'Cancelled'],
    datasets: [
      {
        data: [
          marketData.closed,
          marketData.active,
          marketData.pending,
          marketData.expire,
          marketData.cancelled
        ],
        backgroundColor: [
          '#10B981', 
          '#3B82F6', 
          '#EF4444', 
          '#EC4899',
          '#F97316'
        ],
        borderWidth: 2,
        borderColor: '#ffffff'
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const percentage = ((context.parsed / totalListings) * 100).toFixed(0);
            return `${context.label}: ${context.parsed.toLocaleString()} (${percentage}%)`;
          }
        }
      },
      permanentLabels: {
        enabled: true
      }
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="min-h-screen bg-gray-50 p-6"
    >
      <SuccessNotification successMessage={successMessage} />
      <ErrorNotification errorMessage={errorMessage} />
      <SharedStyles />
      
      <div className="max-w-6xl mx-auto">
        <motion.h1 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
          className="text-4xl font-bold text-gray-800 text-center mb-8"
        >
          Market Analytics
        </motion.h1>
        
        {/* Top Stats */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="bg-white rounded-lg shadow-lg p-6 mb-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <StatCard
              title="Average Listing Price"
              subtitle="Per Sqft."
              value={marketData.avgListingPrice}
              onChange={updateField}
              field="avgListingPrice"
              prefix="$"
              size="large"
              color="text-blue-600"
            />
            <StatCard
              title="# Active Agents"
              subtitle="(Done At least 1 Deal)"
              value={marketData.activeAgents}
              onChange={updateField}
              field="activeAgents"
              size="large"
              color="text-green-600"
            />
          </div>
        </motion.div>

        {/* Middle Stats */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="bg-white rounded-lg shadow-lg p-6 mb-6"
        >
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4 divide-x divide-gray-200">
            <motion.div variants={cardVariants} className="px-3">
              <div className="flex items-center justify-center mb-2">
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: "spring" }}
                  className="w-3 h-3 bg-green-500 rounded-full mr-2"
                ></motion.span>
                <span className="text-sm font-medium text-gray-600"># Closed</span>
              </div>
              <div className="text-center flex justify-center">
                <EditableNumber 
                  value={marketData.closed} 
                  onSave={(value) => updateField('closed', value)}
                  className="text-gray-800"
                  size="medium"
                  field="closed"
                  errors={errors}
                  onClearError={clearError}
                  onSetError={setError}
                  validateInput={validateInput}
                  validateBusinessLogic={validateBusinessLogic}
                  currentState={marketData}
                />
              </div>
            </motion.div>

            <motion.div variants={cardVariants} className="px-3">
              <div className="flex items-center justify-center mb-2">
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.4, type: "spring" }}
                  className="w-3 h-3 bg-red-500 rounded-full mr-2"
                ></motion.span>
                <span className="text-sm font-medium text-gray-600"># Pending</span>
              </div>
              <div className="text-center flex justify-center">
                <EditableNumber 
                  value={marketData.pending} 
                  onSave={(value) => updateField('pending', value)}
                  className="text-gray-800"
                  size="medium"
                  field="pending"
                  errors={errors}
                  onClearError={clearError}
                  onSetError={setError}
                  validateInput={validateInput}
                  validateBusinessLogic={validateBusinessLogic}
                  currentState={marketData}
                />
              </div>
            </motion.div>

            <motion.div variants={cardVariants} className="px-3">
              <div className="flex items-center justify-center mb-2">
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, type: "spring" }}
                  className="w-3 h-3 bg-blue-500 rounded-full mr-2"
                ></motion.span>
                <span className="text-sm font-medium text-gray-600"># Active</span>
              </div>
              <div className="text-center flex justify-center">
                <EditableNumber 
                  value={marketData.active} 
                  onSave={(value) => updateField('active', value)}
                  className="text-gray-800"
                  size="medium"
                  field="active"
                  errors={errors}
                  onClearError={clearError}
                  onSetError={setError}
                  validateInput={validateInput}
                  validateBusinessLogic={validateBusinessLogic}
                  currentState={marketData}
                />
              </div>
            </motion.div>

            <StatCard
              title="Property Price"
              subtitle="Market Median"
              value={marketData.propertyPriceMedian}
              onChange={updateField}
              field="propertyPriceMedian"
              prefix="$"
              size="small"
            />

            <StatCard
              title="Avg. Days from"
              subtitle="Pending to Closed"
              value={marketData.avgDaysPendingToClosed}
              onChange={updateField}
              field="avgDaysPendingToClosed"
              size="small"
            />

            <StatCard
              title="Gross Income"
              subtitle="(Commission)"
              value={marketData.grossIncome}
              onChange={updateField}
              field="grossIncome"
              prefix="$"
              size="small"
              color="text-green-600"
            />
          </div>
        </motion.div>

        {/* Agent Deal Types */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="bg-white rounded-lg shadow-lg p-6 mb-6"
        >
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            <StatCard
              title="Multiple-Agent Deal"
              subtitle="(Seller)"
              value={marketData.multipleAgentSeller}
              onChange={updateField}
              field="multipleAgentSeller"
              suffix="%"
              color="text-purple-600"
            />

            <StatCard
              title="Multiple-Agent Deal"
              subtitle="(Buyer)"
              value={marketData.multipleAgentBuyer}
              onChange={updateField}
              field="multipleAgentBuyer"
              suffix="%"
              color="text-purple-600"
            />

            <StatCard
              title="Duel"
              subtitle="(Buyer, Seller)"
              value={marketData.duel}
              onChange={updateField}
              field="duel"
              suffix="%"
              color="text-orange-600"
            />

            <StatCard
              title="Single Agent Deal"
              subtitle="(Seller)"
              value={marketData.singleAgentSeller}
              onChange={updateField}
              field="singleAgentSeller"
              suffix="%"
              color="text-blue-600"
            />

            <StatCard
              title="Single Agent Deal"
              subtitle="(Buyer)"
              value={marketData.singleAgentBuyer}
              onChange={updateField}
              field="singleAgentBuyer"
              suffix="%"
              color="text-blue-600"
            />
          </div>
        </motion.div>

        {/* Chart Section */}
        <motion.div 
          variants={slideInVariants}
          initial="hidden"
          animate="visible"
          className="bg-white rounded-lg shadow-lg p-6"
        >
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-2xl font-bold text-gray-800 text-center mb-6"
          >
            Distribution of Property Listing Status
          </motion.h2>
          <div className="flex flex-col lg:flex-row items-center gap-8">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="w-full lg:w-1/2 h-80"
            >
              <Pie data={chartData} options={chartOptions} />
            </motion.div>

            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="w-full lg:w-1/2 space-y-3"
            >
              {[
                { label: 'Closed', value: marketData.closed, color: 'bg-green-500', field: 'closed' },
                { label: 'Active', value: marketData.active, color: 'bg-blue-500', field: 'active' },
                { label: 'Pending', value: marketData.pending, color: 'bg-red-500', field: 'pending' },
                { label: 'Expire', value: marketData.expire, color: 'bg-pink-500', field: 'expire' },
                { label: 'Cancelled', value: marketData.cancelled, color: 'bg-orange-500', field: 'cancelled' }
              ].map((item, index) => (
                <motion.div 
                  key={item.label}
                  variants={cardVariants}
                  whileHover={{ scale: 1.02, x: 10 }}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center">
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.1 * index, type: "spring" }}
                      className={`w-4 h-4 rounded-full ${item.color} mr-3`}
                    ></motion.div>
                    <span className="font-medium text-gray-700">{item.label}</span>
                  </div>
                  <div className="text-right flex items-center gap-4">
                    <div className="font-bold text-gray-800">
                      <EditableNumber 
                        value={item.value} 
                        onSave={(value) => updateField(item.field, value)}
                        className="font-bold text-gray-800"
                        size="medium"
                        field={item.field}
                        errors={errors}
                        onClearError={clearError}
                        onSetError={setError}
                        validateInput={validateInput}
                        validateBusinessLogic={validateBusinessLogic}
                        currentState={marketData}
                      />
                    </div>
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.2 * index }}
                      className="text-sm text-gray-500 min-w-[50px]"
                    >
                      ({((item.value / totalListings) * 100).toFixed(0)}%)
                    </motion.div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-center text-gray-500 text-sm mt-6"
          >
            Data as of July 31, 2025
          </motion.p>
        </motion.div>

        {/* Help Section */}
        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100"
        >
          <div className="flex items-center justify-center mb-4">
            <motion.div 
              initial={{ rotate: -180, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ delay: 1, type: "spring" }}
              className="p-2 rounded-full bg-blue-500 text-white mr-3"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="m18.5 2.5 a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </motion.div>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
              className="text-blue-800 font-medium"
            >
              Click on any number to edit it. All changes are validated and saved automatically!
            </motion.p>
          </div>
          
          {/* Validation Rules Info */}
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
                <li>• Percentages between 0-100%</li>
                <li>• Reasonable market ranges</li>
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
                <li>• Agent percentages ≤ 100%</li>
                <li>• Reasonable agent-to-deal ratios</li>
                <li>• Market-realistic values</li>
              </ul>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};

const MarketAnalytics = () => {
  return (
    <Layout>
      <MarketDataProvider>
        <MarketAnalyticsDashboard />
      </MarketDataProvider>
    </Layout>
  );
};

export default MarketAnalytics;