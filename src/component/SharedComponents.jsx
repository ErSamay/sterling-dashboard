import React, { useState, useRef, useEffect } from 'react';
import { Edit2, AlertCircle, CheckCircle, XCircle } from 'lucide-react';

// Success notification component
export const SuccessNotification = ({ successMessage }) => {
  if (!successMessage) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
      <div className="bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center">
        <CheckCircle size={20} className="mr-2" />
        <span className="font-medium">{successMessage}</span>
      </div>
    </div>
  );
};

// Error notification component
export const ErrorNotification = ({ errorMessage }) => {
  if (!errorMessage) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
      <div className="bg-red-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center max-w-sm">
        <XCircle size={20} className="mr-2 flex-shrink-0" />
        <span className="font-medium text-sm">{errorMessage}</span>
      </div>
    </div>
  );
};

// Shared validation function
// eslint-disable-next-line react-refresh/only-export-components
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

// Editable Number Component
export const EditableNumber = ({ 
  value, 
  onSave, 
  prefix = '', 
  suffix = '', 
  className = '', 
  size = 'normal', 
  field,
  errors = {},
  onClearError = () => {},
  onSetError = () => {},
  validateInput = () => ({ isValid: true }),
  validateBusinessLogic = () => ({ isValid: true }),
  currentState = {},
  section = ''
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(value.toString());
  const [isHovered, setIsHovered] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 'auto', height: 'auto' });
  const inputRef = useRef(null);
  const displayRef = useRef(null);

  const hasError = errors[field];

  useEffect(() => {
    setInputValue(value.toString());
  }, [value]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  // Capture dimensions before editing to prevent layout shift
  useEffect(() => {
    if (displayRef.current && !isEditing) {
      const rect = displayRef.current.getBoundingClientRect();
      setDimensions({
        width: Math.max(rect.width + 20, 80), // Add padding, minimum 80px
        height: rect.height
      });
    }
  }, [value, isEditing]);

  const handleEdit = (e) => {
    e.stopPropagation();
    setIsEditing(true);
    onClearError(field);
  };

  const handleSave = () => {
    // Validate input
    const inputValidation = validateInput(field, inputValue);
    if (!inputValidation.isValid) {
      onSetError(field, inputValidation.message);
      return;
    }

    const numValue = parseFloat(inputValue);
    
    // Validate business logic
    const businessValidation = validateBusinessLogic(field, numValue, currentState, section);
    if (!businessValidation.isValid) {
      onSetError(field, businessValidation.message);
      return;
    }

    // If all validations pass
    onSave(numValue);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setInputValue(value.toString());
    setIsEditing(false);
    onClearError(field);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  const handleBlur = () => {
    handleSave();
  };

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(num >= 10000000 ? 0 : 1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(0) + 'K';
    }
    return num.toLocaleString();
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'large': return 'text-4xl';
      case 'medium': return 'text-2xl';
      case 'small': return 'text-lg';
      default: return 'text-2xl';
    }
  };

  const displayText = `${prefix}${formatNumber(value)}${suffix}`;

  // Container with fixed dimensions to prevent layout shift
  const containerStyle = {
    width: dimensions.width,
    height: dimensions.height,
    minWidth: '80px',
    minHeight: '2rem',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center'
  };

  return (
    <div className="inline-block relative">
      <div
        className={`inline-block group cursor-pointer relative ${hasError ? 'animate-pulse' : ''}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleEdit}
        title={hasError ? hasError : "Click to edit"}
        style={containerStyle}
      >
        {isEditing ? (
          <input
            ref={inputRef}
            type="number"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyPress}
            className={`
              ${hasError ? 'bg-red-50 border-red-300 text-red-700' : 'bg-blue-50 border-blue-300'} 
              border-2 rounded px-2 py-1 text-center font-bold 
              ${getSizeClasses()} ${className} outline-none w-full h-full
            `}
            step="0.1"
            style={{
              width: '100%',
              height: '100%',
              minWidth: '80px'
            }}
          />
        ) : (
          <>
            <span 
              ref={displayRef}
              className={`
                ${className} ${getSizeClasses()} font-bold 
                transition-all duration-200 
                ${hasError ? 'text-red-600 bg-red-50/50 border-red-300' : 'group-hover:text-blue-600 group-hover:bg-blue-50/50 group-hover:border-blue-300'}
                px-1 py-0.5 rounded text-center
                group-hover:shadow-sm
                border-b border-transparent
                group-hover:border-dashed
                w-full inline-block
              `}
            >
              {displayText}
            </span>
            
            {hasError ? (
              <AlertCircle 
                size={12} 
                className="absolute -top-1 -right-1 text-red-500 bg-white rounded-full p-0.5 shadow-sm animate-bounce"
              />
            ) : (
              <Edit2 
                size={12} 
                className={`
                  absolute -top-1 -right-1 text-blue-500 bg-white rounded-full p-0.5
                  transition-all duration-200 shadow-sm
                  ${isHovered ? 'opacity-80 scale-100' : 'opacity-0 scale-75'}
                `}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

// Shared styles (to be included where components are used)
export const SharedStyles = () => (
  <style jsx>{`
    @keyframes slide-in-right {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    
    .animate-slide-in-right {
      animation: slide-in-right 0.3s ease-out;
    }
    
    kbd {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
    }
  `}</style>
);