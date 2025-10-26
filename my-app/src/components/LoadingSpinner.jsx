/**
 * LoadingSpinner Component
 * A reusable loading spinner component with customizable size and color
 */

import React from 'react';

/**
 * LoadingSpinner component
 * @param {Object} props - Component props
 * @param {string} props.size - Size of the spinner ('sm', 'md', 'lg', 'xl')
 * @param {string} props.color - Color theme ('purple', 'blue', 'white')
 * @param {string} props.className - Additional CSS classes
 * @param {boolean} props.fullScreen - Whether to show as full screen overlay
 * @param {string} props.message - Optional loading message
 */
const LoadingSpinner = ({ 
  size = 'lg', 
  color = 'purple', 
  className = '', 
  fullScreen = true,
  message = 'Loading...'
}) => {
  // Size mappings
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-16 w-16',
    xl: 'h-24 w-24'
  };

  // Color mappings
  const colorClasses = {
    purple: 'border-purple-600',
    blue: 'border-blue-600',
    white: 'border-white'
  };

  const spinnerClasses = `
    animate-spin rounded-full border-t-4 border-solid
    ${sizeClasses[size]} 
    ${colorClasses[color]}
    ${className}
  `.trim();

  const content = (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className={spinnerClasses}></div>
      {message && (
        <p className={`text-sm font-medium ${
          color === 'white' ? 'text-white' : 'text-gray-600'
        }`}>
          {message}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-linear-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
};

export default LoadingSpinner;