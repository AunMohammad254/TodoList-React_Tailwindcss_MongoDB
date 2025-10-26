/**
 * @fileoverview Authentication Context Definition
 * @description Defines the authentication context
 * @author TodoList App
 * @version 1.0.0
 */

import { createContext } from 'react';

/**
 * @typedef {Object} User
 * @property {string} _id - Unique user identifier
 * @property {string} name - User's display name
 * @property {string} email - User's email address
 * @property {string} createdAt - ISO string of user creation date
 * @property {string} [updatedAt] - ISO string of last update date
 */

/**
 * @typedef {Object} AuthContextValue
 * @property {User|null} user - Current authenticated user or null if not logged in
 * @property {boolean} isLoading - Whether an authentication operation is in progress
 * @property {string|null} error - Current error message or null if no error
 * @property {boolean} isAuthenticated - Whether user is currently authenticated
 * @property {Function} login - Function to log in a user
 * @property {Function} register - Function to register a new user
 * @property {Function} logout - Function to log out the current user
 * @property {Function} updateProfile - Function to update user profile
 * @property {Function} changePassword - Function to change user password
 * @property {Function} clearError - Function to clear current error state
 */

/**
 * Authentication context
 */
export const AuthContext = createContext(null);