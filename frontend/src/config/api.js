// API Configuration
const API_CONFIG = {
  development: 'http://localhost:3000',
  production: window.location.origin + '/api'
};

// Get the current environment
const getEnvironment = () => {
  // Check if we're in development (localhost or local IP)
  const hostname = window.location.hostname;
  const isDevelopment = hostname === 'localhost' || 
                       hostname === '127.0.0.1' || 
                       hostname.startsWith('192.168.') ||
                       hostname.startsWith('10.') ||
                       hostname.startsWith('172.');
  
  return isDevelopment ? 'development' : 'production';
};

// Get the base API URL
export const getApiBaseUrl = () => {
  const environment = getEnvironment();
  return API_CONFIG[environment];
};

// API endpoints
export const API_ENDPOINTS = {
  todos: '/todos',
  health: '/health'
};

// Helper function to build full API URL
export const buildApiUrl = (endpoint) => {
  const baseUrl = getApiBaseUrl();
  return `${baseUrl}${endpoint}`;
};

// Default fetch options
export const defaultFetchOptions = {
  headers: {
    'Content-Type': 'application/json',
  },
};

// API helper functions
export const apiRequest = async (endpoint, options = {}) => {
  const url = buildApiUrl(endpoint);
  const config = {
    ...defaultFetchOptions,
    ...options,
    headers: {
      ...defaultFetchOptions.headers,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`API request failed for ${endpoint}:`, error);
    throw error;
  }
};