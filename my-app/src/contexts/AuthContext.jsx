/**
 * @fileoverview Authentication Provider
 * @description Provides authentication context to child components and manages global auth state
 * @author TodoList App
 * @version 1.0.0
 */

import { useState, useEffect, useCallback } from 'react';
import { AuthContext } from './AuthContextDefinition.jsx';
import { authAPI, apiUtils } from '../services/api.js';

/**
 * Authentication Provider Component
 * @description Provides authentication context to child components and manages global auth state
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components that will have access to auth context
 * @returns {React.ReactElement} Provider component wrapping children with auth context
 * @example
 * ```jsx
 * function App() {
 *   return (
 *     <AuthProvider>
 *       <TodoApp />
 *     </AuthProvider>
 *   );
 * }
 * ```
 */
export const AuthProvider = ({ children }) => {
  // State management
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Computed property for authentication status
   */
  const isAuthenticated = Boolean(user && localStorage.getItem('token'));

  /**
   * Clear error state
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Check for existing authentication on component mount
   */
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await authAPI.getProfile();
        
        if (response.status === 'success' && response.data?.user) {
          setUser(response.data.user);
        } else {
          // Invalid token, remove it
          localStorage.removeItem('token');
        }
      } catch (err) {
        console.error('Auth check failed:', err);
        localStorage.removeItem('token');
        setError('Session expired. Please log in again.');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  /**
   * Login function
   * @param {string} email - User's email address
   * @param {string} password - User's password
   * @returns {Promise<boolean>} Success status
   */
  const login = useCallback(async (email, password) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authAPI.login(email, password);
      
      if (response.status === 'success' && response.data?.user && response.data?.token) {
        setUser(response.data.user);
        localStorage.setItem('token', response.data.token);
        return true;
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (err) {
      const errorMessage = apiUtils.getErrorMessage(err);
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Registration function
   * @param {string} name - User's display name
   * @param {string} email - User's email address
   * @param {string} password - User's password
   * @returns {Promise<boolean>} Success status
   */
  const register = useCallback(async (name, email, password) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authAPI.register(name, email, password);
      
      if (response.status === 'success' && response.data?.user && response.data?.token) {
        setUser(response.data.user);
        localStorage.setItem('token', response.data.token);
        return true;
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (err) {
      const errorMessage = apiUtils.getErrorMessage(err);
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Logout function
   * @returns {Promise<void>}
   */
  const logout = useCallback(async () => {
    setIsLoading(true);
    
    try {
      await authAPI.logout();
    } catch (err) {
      console.error('Logout error:', err);
      // Continue with logout even if API call fails
    } finally {
      setUser(null);
      localStorage.removeItem('token');
      setError(null);
      setIsLoading(false);
    }
  }, []);

  /**
   * Update user profile
   * @param {Object} profileData - Updated profile data
   * @returns {Promise<boolean>} Success status
   */
  const updateProfile = useCallback(async (profileData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authAPI.updateProfile(profileData);
      
      if (response.status === 'success' && response.data?.user) {
        setUser(response.data.user);
        return true;
      } else {
        throw new Error(response.message || 'Profile update failed');
      }
    } catch (err) {
      const errorMessage = apiUtils.getErrorMessage(err);
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Change user password
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<boolean>} Success status
   */
  const changePassword = useCallback(async (currentPassword, newPassword) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authAPI.changePassword(currentPassword, newPassword);
      
      if (response.status === 'success') {
        return true;
      } else {
        throw new Error(response.message || 'Password change failed');
      }
    } catch (err) {
      const errorMessage = apiUtils.getErrorMessage(err);
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Context value
  const contextValue = {
    user,
    isLoading,
    error,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    clearError
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};