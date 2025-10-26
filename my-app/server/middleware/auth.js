/**
 * Authentication middleware for protecting routes
 * Handles JWT token verification and user authentication
 */

import jwt from 'jsonwebtoken';
import { getDB } from '../config/database.js';
import { APIError, catchAsync } from './errorHandler.js';
import { ObjectId } from 'mongodb';

/**
 * Middleware to protect routes - requires valid JWT token
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {Function} next - Express next function
 */
export const protect = catchAsync(async (req, res, next) => {
  // 1) Getting token and check if it exists
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new APIError('You are not logged in! Please log in to get access.', 401));
  }

  // 2) Verification of token
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // 3) Check if user still exists
  const db = getDB();
  const currentUser = await db.collection('users').findOne({ 
    _id: new ObjectId(decoded.id) 
  });

  if (!currentUser) {
    return next(new APIError('The user belonging to this token does no longer exist.', 401));
  }

  // 4) Check if user changed password after the token was issued
  if (changedPasswordAfter(currentUser.passwordChangedAt, decoded.iat)) {
    return next(new APIError('User recently changed password! Please log in again.', 401));
  }

  // Grant access to protected route
  req.user = currentUser;
  next();
});

/**
 * Check if password was changed after JWT was issued
 * @param {Date} passwordChangedAt - Date when password was last changed
 * @param {number} JWTTimestamp - JWT issued at timestamp
 * @returns {boolean} True if password was changed after JWT was issued
 */
const changedPasswordAfter = (passwordChangedAt, JWTTimestamp) => {
  if (passwordChangedAt) {
    const changedTimestamp = parseInt(passwordChangedAt.getTime() / 1000, 10);
    return JWTTimestamp < changedTimestamp;
  }
  
  // False means NOT changed
  return false;
};

/**
 * Middleware to restrict access to certain roles
 * @param {...string} roles - Allowed roles
 * @returns {Function} Middleware function
 */
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new APIError('You do not have permission to perform this action', 403));
    }
    next();
  };
};

/**
 * Optional authentication middleware - doesn't throw error if no token
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {Function} next - Express next function
 */
export const optionalAuth = catchAsync(async (req, res, next) => {
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const db = getDB();
      const currentUser = await db.collection('users').findOne({ 
        _id: new ObjectId(decoded.id) 
      });

      if (currentUser && !changedPasswordAfter(currentUser.passwordChangedAt, decoded.iat)) {
        req.user = currentUser;
      }
    } catch (error) {
      // Token is invalid, but we don't throw an error
      console.log('Invalid token in optional auth:', error.message);
    }
  }

  next();
});