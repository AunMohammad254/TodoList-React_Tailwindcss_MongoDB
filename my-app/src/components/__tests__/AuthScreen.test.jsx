/**
 * Tests for AuthScreen Component
 * Comprehensive testing of authentication UI and interactions
 */

import React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AuthScreen from '../AuthScreen.jsx';
import { renderWithProviders, mockAuthContext } from '../../test/utils.jsx';

describe('AuthScreen Component', () => {
  let mockAuth;

  beforeEach(() => {
    mockAuth = {
      ...mockAuthContext,
      user: null,
      login: vi.fn(),
      register: vi.fn(),
      clearError: vi.fn()
    };
  });

  describe('Initial Render', () => {
    it('should render login form by default', () => {
      renderWithProviders(<AuthScreen />, { authValue: mockAuth });
      
      expect(screen.getByText('Welcome Back')).toBeInTheDocument();
      expect(screen.getByText('Sign in to your account')).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    });

    it('should have toggle to registration form', () => {
      renderWithProviders(<AuthScreen />, { authValue: mockAuth });
      
      expect(screen.getByText(/don't have an account/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /sign up/i })).toBeInTheDocument();
    });
  });

  describe('Form Toggle', () => {
    it('should switch to registration form when sign up is clicked', async () => {
      const user = userEvent.setup();
      renderWithProviders(<AuthScreen />, { authValue: mockAuth });
      
      const signUpButton = screen.getByRole('button', { name: /sign up/i });
      await user.click(signUpButton);
      
      expect(screen.getByText('Create Account')).toBeInTheDocument();
      expect(screen.getByText('Sign up for a new account')).toBeInTheDocument();
      expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    });

    it('should switch back to login form when sign in is clicked', async () => {
      const user = userEvent.setup();
      renderWithProviders(<AuthScreen />, { authValue: mockAuth });
      
      // Switch to registration
      await user.click(screen.getByRole('button', { name: /sign up/i }));
      expect(screen.getByText('Create Account')).toBeInTheDocument();
      
      // Switch back to login
      await user.click(screen.getByRole('button', { name: /sign in/i }));
      expect(screen.getByText('Welcome Back')).toBeInTheDocument();
    });

    it('should clear form data when switching between forms', async () => {
      const user = userEvent.setup();
      renderWithProviders(<AuthScreen />, { authValue: mockAuth });
      
      // Fill login form
      await user.type(screen.getByLabelText(/email/i), 'test@example.com');
      await user.type(screen.getByLabelText(/password/i), 'password123');
      
      // Switch to registration
      await user.click(screen.getByRole('button', { name: /sign up/i }));
      
      // Check that fields are empty
      expect(screen.getByLabelText(/name/i)).toHaveValue('');
      expect(screen.getByLabelText(/email/i)).toHaveValue('');
      expect(screen.getByLabelText(/password/i)).toHaveValue('');
    });
  });

  describe('Login Form', () => {
    it('should handle login form submission with valid data', async () => {
      const user = userEvent.setup();
      mockAuth.login.mockResolvedValue();
      
      renderWithProviders(<AuthScreen />, { authValue: mockAuth });
      
      await user.type(screen.getByLabelText(/email/i), 'test@example.com');
      await user.type(screen.getByLabelText(/password/i), 'password123');
      await user.click(screen.getByRole('button', { name: /sign in/i }));
      
      expect(mockAuth.login).toHaveBeenCalledWith('test@example.com', 'password123');
    });

    it('should show validation errors for empty fields', async () => {
      const user = userEvent.setup();
      renderWithProviders(<AuthScreen />, { authValue: mockAuth });
      
      await user.click(screen.getByRole('button', { name: /sign in/i }));
      
      expect(screen.getByText('Email is required')).toBeInTheDocument();
      expect(screen.getByText('Password is required')).toBeInTheDocument();
    });

    it('should show validation error for invalid email', async () => {
      const user = userEvent.setup();
      renderWithProviders(<AuthScreen />, { authValue: mockAuth });
      
      await user.type(screen.getByLabelText(/email/i), 'invalid-email');
      await user.type(screen.getByLabelText(/password/i), 'password123');
      await user.click(screen.getByRole('button', { name: /sign in/i }));
      
      expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
    });

    it('should show validation error for short password', async () => {
      const user = userEvent.setup();
      renderWithProviders(<AuthScreen />, { authValue: mockAuth });
      
      await user.type(screen.getByLabelText(/email/i), 'test@example.com');
      await user.type(screen.getByLabelText(/password/i), '123');
      await user.click(screen.getByRole('button', { name: /sign in/i }));
      
      expect(screen.getByText('Password must be at least 6 characters')).toBeInTheDocument();
    });

    it('should disable submit button when loading', () => {
      const loadingAuth = { ...mockAuth, loading: true };
      renderWithProviders(<AuthScreen />, { authValue: loadingAuth });
      
      const submitButton = screen.getByRole('button', { name: /signing in/i });
      expect(submitButton).toBeDisabled();
    });
  });

  describe('Registration Form', () => {
    beforeEach(async () => {
      const user = userEvent.setup();
      renderWithProviders(<AuthScreen />, { authValue: mockAuth });
      await user.click(screen.getByRole('button', { name: /sign up/i }));
    });

    it('should handle registration form submission with valid data', async () => {
      const user = userEvent.setup();
      mockAuth.register.mockResolvedValue();
      
      await user.type(screen.getByLabelText(/name/i), 'Test User');
      await user.type(screen.getByLabelText(/email/i), 'test@example.com');
      await user.type(screen.getByLabelText(/password/i), 'password123');
      await user.click(screen.getByRole('button', { name: /create account/i }));
      
      expect(mockAuth.register).toHaveBeenCalledWith('Test User', 'test@example.com', 'password123');
    });

    it('should show validation errors for empty fields', async () => {
      const user = userEvent.setup();
      
      await user.click(screen.getByRole('button', { name: /create account/i }));
      
      expect(screen.getByText('Name is required')).toBeInTheDocument();
      expect(screen.getByText('Email is required')).toBeInTheDocument();
      expect(screen.getByText('Password is required')).toBeInTheDocument();
    });

    it('should show validation error for short name', async () => {
      const user = userEvent.setup();
      
      await user.type(screen.getByLabelText(/name/i), 'A');
      await user.type(screen.getByLabelText(/email/i), 'test@example.com');
      await user.type(screen.getByLabelText(/password/i), 'password123');
      await user.click(screen.getByRole('button', { name: /create account/i }));
      
      expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument();
    });

    it('should disable submit button when loading', () => {
      const loadingAuth = { ...mockAuth, loading: true };
      renderWithProviders(<AuthScreen />, { authValue: loadingAuth });
      
      const submitButton = screen.getByRole('button', { name: /creating account/i });
      expect(submitButton).toBeDisabled();
    });
  });

  describe('Error Handling', () => {
    it('should display authentication errors', () => {
      const errorAuth = { ...mockAuth, error: 'Invalid credentials' };
      renderWithProviders(<AuthScreen />, { authValue: errorAuth });
      
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
    });

    it('should clear errors when form is changed', async () => {
      const user = userEvent.setup();
      const errorAuth = { ...mockAuth, error: 'Invalid credentials' };
      renderWithProviders(<AuthScreen />, { authValue: errorAuth });
      
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
      
      await user.type(screen.getByLabelText(/email/i), 'test@example.com');
      
      expect(mockAuth.clearError).toHaveBeenCalled();
    });

    it('should clear errors when switching between forms', async () => {
      const user = userEvent.setup();
      const errorAuth = { ...mockAuth, error: 'Invalid credentials' };
      renderWithProviders(<AuthScreen />, { authValue: errorAuth });
      
      await user.click(screen.getByRole('button', { name: /sign up/i }));
      
      expect(mockAuth.clearError).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should have proper form labels', () => {
      renderWithProviders(<AuthScreen />, { authValue: mockAuth });
      
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    });

    it('should have proper form structure', () => {
      renderWithProviders(<AuthScreen />, { authValue: mockAuth });
      
      const form = screen.getByRole('form');
      expect(form).toBeInTheDocument();
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      expect(emailInput).toHaveAttribute('type', 'email');
      expect(passwordInput).toHaveAttribute('type', 'password');
    });

    it('should support keyboard navigation', async () => {
      const user = userEvent.setup();
      renderWithProviders(<AuthScreen />, { authValue: mockAuth });
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });
      
      await user.tab();
      expect(emailInput).toHaveFocus();
      
      await user.tab();
      expect(passwordInput).toHaveFocus();
      
      await user.tab();
      expect(submitButton).toHaveFocus();
    });
  });

  describe('Loading States', () => {
    it('should show loading spinner when loading', () => {
      const loadingAuth = { ...mockAuth, loading: true };
      renderWithProviders(<AuthScreen />, { authValue: loadingAuth });
      
      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    });

    it('should show appropriate button text when loading', () => {
      const loadingAuth = { ...mockAuth, loading: true };
      renderWithProviders(<AuthScreen />, { authValue: loadingAuth });
      
      expect(screen.getByRole('button', { name: /signing in/i })).toBeInTheDocument();
    });
  });
});