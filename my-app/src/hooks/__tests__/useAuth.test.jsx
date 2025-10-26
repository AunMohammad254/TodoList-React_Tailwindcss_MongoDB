/**
 * Tests for useAuth Hook
 * Comprehensive testing of authentication functionality
 */

import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AuthProvider, useAuth } from '../useAuth.jsx';
import { mockUser, mockApiResponses } from '../../test/utils.jsx';
import { authAPI } from '../../services/api.js';

// Mock the authAPI
vi.mock('../../services/api.js', () => ({
  authAPI: {
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    getProfile: vi.fn(),
    updateProfile: vi.fn(),
    changePassword: vi.fn()
  }
}));

describe('useAuth Hook', () => {
  beforeEach(() => {
    // Reset mocks
    vi.clearAllMocks();
    localStorage.clear();
    
    // Setup default mock implementations
    authAPI.login.mockResolvedValue(mockApiResponses.login);
    authAPI.register.mockResolvedValue(mockApiResponses.register);
    authAPI.logout.mockResolvedValue({ status: 'success' });
    authAPI.getProfile.mockResolvedValue({ status: 'success', data: { user: mockUser } });
    authAPI.updateProfile.mockResolvedValue({ status: 'success', data: { user: mockUser } });
    authAPI.changePassword.mockResolvedValue({ status: 'success' });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;

  describe('Initial State', () => {
    it('should initialize with null user and loading false', () => {
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      expect(result.current.user).toBeNull();
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it('should check for existing token on mount', async () => {
      localStorage.setItem('token', 'existing-token');
      
      renderHook(() => useAuth(), { wrapper });
      
      await act(async () => {
        // Wait for useEffect to complete
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      expect(authAPI.getProfile).toHaveBeenCalled();
    });
  });

  describe('Login Functionality', () => {
    it('should login successfully with valid credentials', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });
      
      expect(authAPI.login).toHaveBeenCalledWith('test@example.com', 'password123');
      expect(result.current.user).toEqual(mockUser);
      expect(result.current.error).toBeNull();
    });

    it('should handle login errors', async () => {
      authAPI.login.mockRejectedValue(new Error('Invalid credentials'));
      
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      await act(async () => {
        await result.current.login('test@example.com', 'wrongpassword');
      });
      
      expect(result.current.user).toBeNull();
      expect(result.current.error).toBe('Invalid credentials');
      expect(localStorage.getItem('token')).toBeNull();
    });

    it('should set loading state during login', async () => {
      let resolveLogin;
      const loginPromise = new Promise(resolve => {
        resolveLogin = resolve;
      });
      authAPI.login.mockReturnValue(loginPromise);
      
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      act(() => {
        result.current.login('test@example.com', 'password123');
      });
      
      expect(result.current.loading).toBe(true);
      
      await act(async () => {
        resolveLogin(mockApiResponses.login);
        await loginPromise;
      });
      
      expect(result.current.loading).toBe(false);
    });
  });

  describe('Registration Functionality', () => {
    it('should register successfully with valid data', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      await act(async () => {
        await result.current.register('Test User', 'test@example.com', 'password123');
      });
      
      expect(authAPI.register).toHaveBeenCalledWith('Test User', 'test@example.com', 'password123');
      expect(result.current.user).toEqual(mockUser);
      expect(result.current.error).toBeNull();
      expect(localStorage.getItem('token')).toBe('mock-jwt-token');
    });

    it('should handle registration errors', async () => {
      authAPI.register.mockRejectedValue(new Error('Email already exists'));
      
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      await act(async () => {
        await result.current.register('Test User', 'test@example.com', 'password123');
      });
      
      expect(result.current.user).toBeNull();
      expect(result.current.error).toBe('Email already exists');
      expect(localStorage.getItem('token')).toBeNull();
    });
  });

  describe('Logout Functionality', () => {
    it('should logout successfully', async () => {
      localStorage.setItem('token', 'existing-token');
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      // Set initial user state
      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });
      
      expect(result.current.user).toEqual(mockUser);
      
      await act(async () => {
        await result.current.logout();
      });
      
      expect(authAPI.logout).toHaveBeenCalled();
      expect(result.current.user).toBeNull();
      expect(result.current.error).toBeNull();
      expect(localStorage.getItem('token')).toBeNull();
    });

    it('should handle logout errors gracefully', async () => {
      authAPI.logout.mockRejectedValue(new Error('Logout failed'));
      localStorage.setItem('token', 'existing-token');
      
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      await act(async () => {
        await result.current.logout();
      });
      
      // Should still clear local state even if API call fails
      expect(result.current.user).toBeNull();
      expect(localStorage.getItem('token')).toBeNull();
    });
  });

  describe('Profile Update Functionality', () => {
    it('should update profile successfully', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      // Set initial user state
      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });
      
      const updatedData = { name: 'Updated Name' };
      
      await act(async () => {
        await result.current.updateProfile(updatedData);
      });
      
      expect(authAPI.updateProfile).toHaveBeenCalledWith(updatedData);
      expect(result.current.error).toBeNull();
    });

    it('should handle profile update errors', async () => {
      authAPI.updateProfile.mockRejectedValue(new Error('Update failed'));
      
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      await act(async () => {
        await result.current.updateProfile({ name: 'Updated Name' });
      });
      
      expect(result.current.error).toBe('Update failed');
    });
  });

  describe('Password Change Functionality', () => {
    it('should change password successfully', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      await act(async () => {
        await result.current.changePassword('oldpassword', 'newpassword');
      });
      
      expect(authAPI.changePassword).toHaveBeenCalledWith('oldpassword', 'newpassword');
      expect(result.current.error).toBeNull();
    });

    it('should handle password change errors', async () => {
      authAPI.changePassword.mockRejectedValue(new Error('Invalid current password'));
      
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      await act(async () => {
        await result.current.changePassword('wrongpassword', 'newpassword');
      });
      
      expect(result.current.error).toBe('Invalid current password');
    });
  });

  describe('Error Handling', () => {
    it('should clear errors when clearError is called', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      // Trigger an error
      authAPI.login.mockRejectedValue(new Error('Test error'));
      await act(async () => {
        await result.current.login('test@example.com', 'wrongpassword');
      });
      
      expect(result.current.error).toBe('Test error');
      
      act(() => {
        result.current.clearError();
      });
      
      expect(result.current.error).toBeNull();
    });
  });
});