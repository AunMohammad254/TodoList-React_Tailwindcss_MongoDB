/**
 * Authentication routes for user management
 * Handles registration, login, logout, and profile operations
 */

import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDB } from '../config/database.js';
import { APIError, catchAsync } from '../middleware/errorHandler.js';
import { protect } from '../middleware/auth.js';
import { ObjectId } from 'mongodb';

const router = express.Router();

/**
 * Generate JWT token
 * @param {string} id - User ID
 * @returns {string} JWT token
 */
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

/**
 * Create and send JWT token response
 * @param {Object} user - User object
 * @param {number} statusCode - HTTP status code
 * @param {Response} res - Express response object
 */
const createSendToken = (user, statusCode, res) => {
  const token = signToken(user._id);
  
  // Remove password from output
  const userOutput = { ...user };
  delete userOutput.password;
  delete userOutput.passwordChangedAt;

  res.status(statusCode).json({
    status: 'success',
    token,
    data: {
      user: userOutput
    }
  });
};

/**
 * Validate user input for registration
 * @param {Object} userData - User data to validate
 * @returns {Object} Validation result
 */
const validateUserInput = (userData) => {
  const { username, password, name } = userData;
  const errors = [];

  if (!username || username.trim().length < 3) {
    errors.push('Username must be at least 3 characters long');
  }

  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }

  if (!name || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long');
  }

  // Username validation (allow email format or alphanumeric with underscores)
  if (username && !/^[a-zA-Z0-9._@-]+$/.test(username)) {
    errors.push('Username can only contain letters, numbers, underscores, dots, @ symbol, and hyphens');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', catchAsync(async (req, res, next) => {
  const { username, password, name } = req.body;

  // Validate input
  const validation = validateUserInput({ username, password, name });
  if (!validation.isValid) {
    return next(new APIError(validation.errors.join('. '), 400));
  }

  const db = getDB();

  // Check if user already exists
  const existingUser = await db.collection('users').findOne({ 
    username: username.toLowerCase() 
  });

  if (existingUser) {
    return next(new APIError('Username already exists', 400));
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Create user object
  const newUser = {
    username: username.toLowerCase(),
    name: name.trim(),
    password: hashedPassword,
    createdAt: new Date(),
    updatedAt: new Date(),
    isActive: true
  };

  // Insert user into database
  const result = await db.collection('users').insertOne(newUser);
  
  if (!result.insertedId) {
    return next(new APIError('Failed to create user', 500));
  }

  // Get the created user (without password)
  const createdUser = await db.collection('users').findOne(
    { _id: result.insertedId },
    { projection: { password: 0 } }
  );

  createSendToken(createdUser, 201, res);
}));

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', catchAsync(async (req, res, next) => {
  const { username, password } = req.body;

  // Check if username and password exist
  if (!username || !password) {
    return next(new APIError('Please provide username and password', 400));
  }

  const db = getDB();

  // Check if user exists and password is correct
  const user = await db.collection('users').findOne({ 
    username: username.toLowerCase() 
  });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return next(new APIError('Incorrect username or password', 401));
  }

  // Check if user is active
  if (!user.isActive) {
    return next(new APIError('Your account has been deactivated. Please contact support.', 401));
  }

  // Update last login
  await db.collection('users').updateOne(
    { _id: user._id },
    { 
      $set: { 
        lastLogin: new Date(),
        updatedAt: new Date()
      } 
    }
  );

  createSendToken(user, 200, res);
}));

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', protect, catchAsync(async (req, res, _next) => {
  const userOutput = { ...req.user };
  delete userOutput.password;
  delete userOutput.passwordChangedAt;

  res.status(200).json({
    status: 'success',
    data: {
      user: userOutput
    }
  });
}));

/**
 * @route   PATCH /api/auth/update-profile
 * @desc    Update user profile
 * @access  Private
 */
router.patch('/update-profile', protect, catchAsync(async (req, res, next) => {
  const { name } = req.body;

  if (!name || name.trim().length < 2) {
    return next(new APIError('Name must be at least 2 characters long', 400));
  }

  const db = getDB();

  // Update user profile
  const result = await db.collection('users').findOneAndUpdate(
    { _id: req.user._id },
    { 
      $set: { 
        name: name.trim(),
        updatedAt: new Date()
      } 
    },
    { 
      returnDocument: 'after',
      projection: { password: 0, passwordChangedAt: 0 }
    }
  );

  if (!result.value) {
    return next(new APIError('Failed to update profile', 500));
  }

  res.status(200).json({
    status: 'success',
    data: {
      user: result.value
    }
  });
}));

/**
 * @route   PATCH /api/auth/change-password
 * @desc    Change user password
 * @access  Private
 */
router.patch('/change-password', protect, catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return next(new APIError('Please provide current password and new password', 400));
  }

  if (newPassword.length < 6) {
    return next(new APIError('New password must be at least 6 characters long', 400));
  }

  const db = getDB();

  // Get user with password
  const user = await db.collection('users').findOne({ _id: req.user._id });

  // Check if current password is correct
  if (!(await bcrypt.compare(currentPassword, user.password))) {
    return next(new APIError('Current password is incorrect', 401));
  }

  // Hash new password
  const hashedNewPassword = await bcrypt.hash(newPassword, 12);

  // Update password
  await db.collection('users').updateOne(
    { _id: req.user._id },
    { 
      $set: { 
        password: hashedNewPassword,
        passwordChangedAt: new Date(),
        updatedAt: new Date()
      } 
    }
  );

  res.status(200).json({
    status: 'success',
    message: 'Password changed successfully'
  });
}));

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user (client-side token removal)
 * @access  Private
 */
router.post('/logout', protect, catchAsync(async (req, res, _next) => {
  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully'
  });
}));

export default router;