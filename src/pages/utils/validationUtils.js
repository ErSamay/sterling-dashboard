
export const validationRulesDashboard = {
  totalAgents: { min: 1, max: 10000, type: 'integer', message: 'Total agents must be between 1 and 10,000' },
  activeAgents: { min: 0, max: 10000, type: 'integer', message: 'Active agents must be between 0 and 10,000' },
  inactiveAgents: { min: 0, max: 10000, type: 'integer', message: 'Inactive agents must be between 0 and 10,000' },
  offices: { min: 1, max: 1000, type: 'integer', message: 'Offices must be between 1 and 1,000' },
  allSidesRatio: { min: 0, max: 100, type: 'decimal', message: 'Ratio must be between 0% and 100%' },
  buySideRatio1: { min: 0, max: 100, type: 'decimal', message: 'Ratio must be between 0% and 100%' },
  buySideRatio2: { min: 0, max: 100, type: 'decimal', message: 'Ratio must be between 0% and 100%' },
  allSidesDays: { min: 1, max: 3650, type: 'integer', message: 'Days must be between 1 and 3,650 (10 years)' },
  buySideDays1: { min: 1, max: 3650, type: 'integer', message: 'Days must be between 1 and 3,650 (10 years)' },
  buySideDays2: { min: 1, max: 3650, type: 'integer', message: 'Days must be between 1 and 3,650 (10 years)' },
  totalRevenue: { min: 0, max: 999999, type: 'decimal', message: 'Revenue must be between $0K and $999,999K' },
  monthlySales: { min: 0, max: 10000, type: 'integer', message: 'Monthly sales must be between 0 and 10,000' },
  weeklySales: { min: 0, max: 2000, type: 'integer', message: 'Weekly sales must be between 0 and 2,000' },
  dailySales: { min: 0, max: 300, type: 'integer', message: 'Daily sales must be between 0 and 300' },
  dealsPerAgent: { min: 0, max: 1000, type: 'decimal', message: 'Deals per agent must be between 0 and 1,000' },
  marketRank: { min: 1, max: 100000, type: 'integer', message: 'Market rank must be between 1 and 100,000' }
};

export const validationRulesAnalytics = {
  totalAgents: { min: 1, max: 10000, type: 'integer', message: 'Total agents must be between 1 and 10,000' },
  activeAgents: { min: 0, max: 10000, type: 'integer', message: 'Active agents must be between 0 and 10,000' },
  inactiveAgents: { min: 0, max: 10000, type: 'integer', message: 'Inactive agents must be between 0 and 10,000' },
  offices: { min: 1, max: 1000, type: 'integer', message: 'Offices must be between 1 and 1,000' },
  allSidesRatio: { min: 0, max: 100, type: 'decimal', message: 'Ratio must be between 0% and 100%' },
  buySideRatio1: { min: 0, max: 100, type: 'decimal', message: 'Ratio must be between 0% and 100%' },
  buySideRatio2: { min: 0, max: 100, type: 'decimal', message: 'Ratio must be between 0% and 100%' },
  allSidesDays: { min: 1, max: 3650, type: 'integer', message: 'Days must be between 1 and 3,650 (10 years)' },
  buySideDays1: { min: 1, max: 3650, type: 'integer', message: 'Days must be between 1 and 3,650 (10 years)' },
  buySideDays2: { min: 1, max: 3650, type: 'integer', message: 'Days must be between 1 and 3,650 (10 years)' },
  totalRevenue: { min: 0, max: 999999, type: 'decimal', message: 'Revenue must be between $0K and $999,999K' },
  monthlySales: { min: 0, max: 10000, type: 'integer', message: 'Monthly sales must be between 0 and 10,000' },
  weeklySales: { min: 0, max: 2000, type: 'integer', message: 'Weekly sales must be between 0 and 2,000' },
  dailySales: { min: 0, max: 300, type: 'integer', message: 'Daily sales must be between 0 and 300' },
  dealsPerAgent: { min: 0, max: 1000, type: 'decimal', message: 'Deals per agent must be between 0 and 1,000' },
  marketRank: { min: 1, max: 100000, type: 'integer', message: 'Market rank must be between 1 and 100,000' }
};

export const validationRulesMarketAnalytics = {
  avgListingPrice: { min: 0, max: 10000, type: 'decimal', message: 'Average listing price must be between $0 and $10,000 per sqft' },
  activeAgents: { min: 0, max: 100000, type: 'integer', message: 'Active agents must be between 0 and 100,000' },
  closed: { min: 0, max: 1000000, type: 'integer', message: 'Closed deals must be between 0 and 1,000,000' },
  pending: { min: 0, max: 1000000, type: 'integer', message: 'Pending deals must be between 0 and 1,000,000' },
  active: { min: 0, max: 1000000, type: 'integer', message: 'Active listings must be between 0 and 1,000,000' },
  propertyPriceMedian: { min: 0, max: 50000000, type: 'integer', message: 'Property price median must be between $0 and $50,000,000' },
  avgDaysPendingToClosed: { min: 0, max: 3650, type: 'integer', message: 'Average days must be between 0 and 3,650 (10 years)' },
  grossIncome: { min: 0, max: 99999999999, type: 'integer', message: 'Gross income must be between $0 and $99,999,999,999' },
  multipleAgentSeller: { min: 0, max: 100, type: 'decimal', message: 'Percentage must be between 0% and 100%' },
  multipleAgentBuyer: { min: 0, max: 100, type: 'decimal', message: 'Percentage must be between 0% and 100%' },
  duel: { min: 0, max: 100, type: 'decimal', message: 'Percentage must be between 0% and 100%' },
  singleAgentSeller: { min: 0, max: 100, type: 'decimal', message: 'Percentage must be between 0% and 100%' },
  singleAgentBuyer: { min: 0, max: 100, type: 'decimal', message: 'Percentage must be between 0% and 100%' },
  cancelled: { min: 0, max: 1000000, type: 'integer', message: 'Cancelled listings must be between 0 and 1,000,000' },
  expire: { min: 0, max: 1000000, type: 'integer', message: 'Expired listings must be between 0 and 1,000,000' }
};



export const createValidator = (validationRules) => {
  const validateInput = (field, value) => {
    const rules = validationRules[field];
    if (!rules) return { isValid: true };

    // Check if it's a valid number
    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
      return { isValid: false, message: 'Please enter a valid number' };
    }

    // Check if integer is required but decimal provided
    if (rules.type === 'integer' && !Number.isInteger(numValue)) {
      return { isValid: false, message: 'Please enter a whole number' };
    }

    // Check range
    if (numValue < rules.min || numValue > rules.max) {
      return { isValid: false, message: rules.message };
    }

    return { isValid: true };
  };

  return { validateInput };
};