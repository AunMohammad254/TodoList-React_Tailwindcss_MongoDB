/**
 * API service layer for frontend-backend communication
 * Handles all HTTP requests to the MongoDB backend
 */

/**
 * API configuration
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

/**
 * Custom error class for API errors
 */
export class APIError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.data = data;
  }
}

/**
 * Get authentication token from localStorage
 * @returns {string|null} JWT token
 */
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

/**
 * Set authentication token in localStorage
 * @param {string} token - JWT token
 */
const setAuthToken = (token) => {
  localStorage.setItem('authToken', token);
};

/**
 * Remove authentication token from localStorage
 */
const removeAuthToken = () => {
  localStorage.removeItem('authToken');
};

/**
 * Make HTTP request with error handling
 * @param {string} endpoint - API endpoint
 * @param {Object} options - Fetch options
 * @returns {Promise<Object>} Response data
 */
const makeRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Default headers
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  // Add authorization header if token exists
  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers
  };

  try {
    const response = await fetch(url, config);
    
    // Handle different response types
    let data;
    const contentType = response.headers.get('content-type');
    
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      // Handle authentication errors
      if (response.status === 401) {
        removeAuthToken();
        window.location.reload(); // Redirect to login
      }
      
      throw new APIError(
        data.message || `HTTP error! status: ${response.status}`,
        response.status,
        data
      );
    }

    return data;
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    
    // Network or other errors
    throw new APIError(
      'Network error. Please check your connection and try again.',
      0,
      null
    );
  }
};

/**
 * Authentication API methods
 */
export const authAPI = {
  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} User data and token
   */
  register: async (userData) => {
    const response = await makeRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    
    if (response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  },

  /**
   * Login user
   * @param {Object} credentials - Login credentials
   * @returns {Promise<Object>} User data and token
   */
  login: async (credentials) => {
    const response = await makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    
    if (response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  },

  /**
   * Logout user
   * @returns {Promise<Object>} Logout response
   */
  logout: async () => {
    try {
      const response = await makeRequest('/auth/logout', {
        method: 'POST'
      });
      return response;
    } finally {
      removeAuthToken();
    }
  },

  /**
   * Get current user profile
   * @returns {Promise<Object>} User profile data
   */
  getProfile: async () => {
    return await makeRequest('/auth/me');
  },

  /**
   * Update user profile
   * @param {Object} profileData - Profile update data
   * @returns {Promise<Object>} Updated user data
   */
  updateProfile: async (profileData) => {
    return await makeRequest('/auth/update-profile', {
      method: 'PATCH',
      body: JSON.stringify(profileData)
    });
  },

  /**
   * Change user password
   * @param {Object} passwordData - Password change data
   * @returns {Promise<Object>} Success response
   */
  changePassword: async (passwordData) => {
    return await makeRequest('/auth/change-password', {
      method: 'PATCH',
      body: JSON.stringify(passwordData)
    });
  }
};

/**
 * Todo API methods
 */
export const todoAPI = {
  /**
   * Get all todos for the current user
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Todos data with pagination and stats
   */
  getTodos: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `/todos?${queryString}` : '/todos';
    return await makeRequest(endpoint);
  },

  /**
   * Get a specific todo by ID
   * @param {string} id - Todo ID
   * @returns {Promise<Object>} Todo data
   */
  getTodo: async (id) => {
    return await makeRequest(`/todos/${id}`);
  },

  /**
   * Create a new todo
   * @param {Object} todoData - Todo creation data
   * @returns {Promise<Object>} Created todo data
   */
  createTodo: async (todoData) => {
    return await makeRequest('/todos', {
      method: 'POST',
      body: JSON.stringify(todoData)
    });
  },

  /**
   * Update a todo
   * @param {string} id - Todo ID
   * @param {Object} updateData - Todo update data
   * @returns {Promise<Object>} Updated todo data
   */
  updateTodo: async (id, updateData) => {
    return await makeRequest(`/todos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updateData)
    });
  },

  /**
   * Delete a todo
   * @param {string} id - Todo ID
   * @returns {Promise<Object>} Success response
   */
  deleteTodo: async (id) => {
    return await makeRequest(`/todos/${id}`, {
      method: 'DELETE'
    });
  },

  /**
   * Bulk update todos (for reordering)
   * @param {Array} todos - Array of todo updates
   * @returns {Promise<Object>} Bulk update response
   */
  bulkUpdateTodos: async (todos) => {
    return await makeRequest('/todos/bulk-update', {
      method: 'PATCH',
      body: JSON.stringify({ todos })
    });
  },

  /**
   * Delete all completed todos
   * @returns {Promise<Object>} Delete response
   */
  deleteCompletedTodos: async () => {
    return await makeRequest('/todos/completed', {
      method: 'DELETE'
    });
  }
};

/**
 * Health check API
 */
export const healthAPI = {
  /**
   * Check API health
   * @returns {Promise<Object>} Health status
   */
  check: async () => {
    return await makeRequest('/health');
  }
};

/**
 * Utility functions for API operations
 */
export const apiUtils = {
  /**
   * Check if user is authenticated
   * @returns {boolean} Authentication status
   */
  isAuthenticated: () => {
    return !!getAuthToken();
  },

  /**
   * Extract error message from error object
   * @param {Error|APIError|Object} error - Error object
   * @returns {string} User-friendly error message
   */
  getErrorMessage: (error) => {
    // Handle APIError instances
    if (error instanceof APIError) {
      return error.message;
    }
    
    // Handle standard Error objects
    if (error instanceof Error) {
      return error.message;
    }
    
    // Handle response objects with message property
    if (error && typeof error === 'object' && error.message) {
      return error.message;
    }
    
    // Handle string errors
    if (typeof error === 'string') {
      return error;
    }
    
    // Default fallback message
    return 'An unexpected error occurred. Please try again.';
  },

  /**
   * Token management utilities
   */
  getToken: getAuthToken,

  /**
   * Set authentication token
   */
  setToken: setAuthToken,

  /**
   * Remove authentication token
   */
  removeToken: removeAuthToken
};