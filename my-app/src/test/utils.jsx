/**
 * Test Utilities
 * Common utilities and helpers for testing React components
 */

import React from 'react';
import { render } from '@testing-library/react';
import { vi } from 'vitest';
import { AuthProvider } from '../hooks/useAuth.jsx';

/**
 * Mock user data for testing
 */
export const mockUser = {
  _id: '507f1f77bcf86cd799439011',
  name: 'Test User',
  email: 'test@example.com',
  createdAt: new Date().toISOString()
};

/**
 * Mock todo data for testing
 */
export const mockTodos = [
  {
    _id: '507f1f77bcf86cd799439012',
    text: 'Test Todo 1',
    completed: false,
    userId: mockUser._id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    _id: '507f1f77bcf86cd799439013',
    text: 'Test Todo 2',
    completed: true,
    userId: mockUser._id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

/**
 * Mock API responses
 */
export const mockApiResponses = {
  login: {
    status: 'success',
    data: {
      user: mockUser,
      token: 'mock-jwt-token'
    }
  },
  register: {
    status: 'success',
    data: {
      user: mockUser,
      token: 'mock-jwt-token'
    }
  },
  todos: {
    status: 'success',
    data: {
      todos: mockTodos,
      pagination: {
        page: 1,
        limit: 10,
        total: 2,
        pages: 1
      },
      statistics: {
        total: 2,
        completed: 1,
        active: 1
      }
    }
  },
  createTodo: {
    status: 'success',
    data: {
      todo: mockTodos[0]
    }
  }
};

/**
 * Mock auth context value
 */
export const mockAuthContext = {
  user: mockUser,
  loading: false,
  error: null,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  updateProfile: vi.fn(),
  changePassword: vi.fn()
};

/**
 * Mock todos context value
 */
export const mockTodosContext = {
  todos: mockTodos,
  loading: false,
  error: null,
  statistics: {
    total: 2,
    completed: 1,
    active: 1
  },
  loadTodos: vi.fn(),
  createTodo: vi.fn(),
  updateTodo: vi.fn(),
  deleteTodo: vi.fn(),
  toggleTodo: vi.fn(),
  bulkUpdateTodos: vi.fn(),
  deleteCompletedTodos: vi.fn(),
  reorderTodos: vi.fn()
};

/**
 * Custom render function with providers
 * @param {React.ReactElement} ui - Component to render
 * @param {Object} options - Render options
 * @param {Object} options.authValue - Mock auth context value
 * @param {Object} options.todosValue - Mock todos context value
 * @returns {Object} Render result
 */
export const renderWithProviders = (ui, options = {}) => {
  const {
    authValue = mockAuthContext,
    ...renderOptions
  } = options;

  const Wrapper = ({ children }) => (
    <AuthProvider value={authValue}>
      {children}
    </AuthProvider>
  );

  return render(ui, { wrapper: Wrapper, ...renderOptions });
};

/**
 * Mock fetch implementation
 * @param {string} url - Request URL
 * @param {Object} options - Request options
 * @returns {Promise} Mock response
 */
export const mockFetch = (url, options = {}) => {
  const method = options.method || 'GET';
  
  // Mock different endpoints
  if (url.includes('/auth/login') && method === 'POST') {
    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve(mockApiResponses.login)
    });
  }
  
  if (url.includes('/auth/register') && method === 'POST') {
    return Promise.resolve({
      ok: true,
      status: 201,
      json: () => Promise.resolve(mockApiResponses.register)
    });
  }
  
  if (url.includes('/todos') && method === 'GET') {
    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve(mockApiResponses.todos)
    });
  }
  
  if (url.includes('/todos') && method === 'POST') {
    return Promise.resolve({
      ok: true,
      status: 201,
      json: () => Promise.resolve(mockApiResponses.createTodo)
    });
  }
  
  // Default response
  return Promise.resolve({
    ok: true,
    status: 200,
    json: () => Promise.resolve({ status: 'success', data: {} })
  });
};

/**
 * Mock error response
 * @param {number} status - HTTP status code
 * @param {string} message - Error message
 * @returns {Promise} Mock error response
 */
export const mockErrorResponse = (status = 400, message = 'Bad Request') => {
  return Promise.resolve({
    ok: false,
    status,
    json: () => Promise.resolve({
      status: 'error',
      message
    })
  });
};

/**
 * Wait for async operations to complete
 * @param {number} ms - Milliseconds to wait
 * @returns {Promise} Promise that resolves after specified time
 */
export const waitFor = (ms = 0) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};