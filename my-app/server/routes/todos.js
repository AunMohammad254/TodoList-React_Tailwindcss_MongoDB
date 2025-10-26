/**
 * Todo routes for CRUD operations
 * Handles creating, reading, updating, and deleting todos
 */

import express from 'express';
import { getDB } from '../config/database.js';
import { APIError, catchAsync } from '../middleware/errorHandler.js';
import { protect } from '../middleware/auth.js';
import { ObjectId } from 'mongodb';

const router = express.Router();

// Protect all routes after this middleware
router.use(protect);

/**
 * Validate todo input
 * @param {Object} todoData - Todo data to validate
 * @returns {Object} Validation result
 */
const validateTodoInput = (todoData) => {
  const { text } = todoData;
  const errors = [];

  if (!text || text.trim().length === 0) {
    errors.push('Todo text is required');
  }

  if (text && text.trim().length > 500) {
    errors.push('Todo text must be less than 500 characters');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * @route   GET /api/todos
 * @desc    Get all todos for the authenticated user
 * @access  Private
 */
router.get('/', catchAsync(async (req, res, _next) => {
  const db = getDB();
  
  // Parse query parameters
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 50;
  const skip = (page - 1) * limit;
  const completed = req.query.completed;
  const sortBy = req.query.sortBy || 'createdAt';
  const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

  // Build filter
  const filter = { userId: req.user._id };
  
  if (completed !== undefined) {
    filter.completed = completed === 'true';
  }

  // Build sort object
  const sort = {};
  sort[sortBy] = sortOrder;

  // Get todos with pagination
  const todos = await db.collection('todos')
    .find(filter)
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .toArray();

  // Get total count for pagination
  const totalTodos = await db.collection('todos').countDocuments(filter);
  const totalPages = Math.ceil(totalTodos / limit);

  // Get statistics
  const stats = await db.collection('todos').aggregate([
    { $match: { userId: req.user._id } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        completed: { $sum: { $cond: ['$completed', 1, 0] } },
        pending: { $sum: { $cond: ['$completed', 0, 1] } }
      }
    }
  ]).toArray();

  const statistics = stats[0] || { total: 0, completed: 0, pending: 0 };

  res.status(200).json({
    status: 'success',
    results: todos.length,
    pagination: {
      currentPage: page,
      totalPages,
      totalTodos,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    },
    statistics,
    data: {
      todos
    }
  });
}));

/**
 * @route   GET /api/todos/:id
 * @desc    Get a specific todo by ID
 * @access  Private
 */
router.get('/:id', catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    return next(new APIError('Invalid todo ID', 400));
  }

  const db = getDB();
  
  const todo = await db.collection('todos').findOne({
    _id: new ObjectId(id),
    userId: req.user._id
  });

  if (!todo) {
    return next(new APIError('Todo not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      todo
    }
  });
}));

/**
 * @route   POST /api/todos
 * @desc    Create a new todo
 * @access  Private
 */
router.post('/', catchAsync(async (req, res, next) => {
  const { text, priority = 'medium' } = req.body;

  // Validate input
  const validation = validateTodoInput({ text });
  if (!validation.isValid) {
    return next(new APIError(validation.errors.join('. '), 400));
  }

  // Validate priority
  const validPriorities = ['low', 'medium', 'high'];
  if (!validPriorities.includes(priority)) {
    return next(new APIError('Priority must be low, medium, or high', 400));
  }

  const db = getDB();

  // Create todo object
  const newTodo = {
    text: text.trim(),
    completed: false,
    priority,
    userId: req.user._id,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  // Insert todo into database
  const result = await db.collection('todos').insertOne(newTodo);
  
  if (!result.insertedId) {
    return next(new APIError('Failed to create todo', 500));
  }

  // Get the created todo
  const createdTodo = await db.collection('todos').findOne({ _id: result.insertedId });

  res.status(201).json({
    status: 'success',
    data: {
      todo: createdTodo
    }
  });
}));

/**
 * @route   PATCH /api/todos/:id
 * @desc    Update a todo
 * @access  Private
 */
router.patch('/:id', catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { text, completed, priority } = req.body;

  if (!ObjectId.isValid(id)) {
    return next(new APIError('Invalid todo ID', 400));
  }

  const db = getDB();

  // Check if todo exists and belongs to user
  const existingTodo = await db.collection('todos').findOne({
    _id: new ObjectId(id),
    userId: req.user._id
  });

  if (!existingTodo) {
    return next(new APIError('Todo not found', 404));
  }

  // Build update object
  const updateData = { updatedAt: new Date() };

  if (text !== undefined) {
    const validation = validateTodoInput({ text });
    if (!validation.isValid) {
      return next(new APIError(validation.errors.join('. '), 400));
    }
    updateData.text = text.trim();
  }

  if (completed !== undefined) {
    updateData.completed = Boolean(completed);
    if (updateData.completed) {
      updateData.completedAt = new Date();
    } else {
      updateData.completedAt = null;
    }
  }

  if (priority !== undefined) {
    const validPriorities = ['low', 'medium', 'high'];
    if (!validPriorities.includes(priority)) {
      return next(new APIError('Priority must be low, medium, or high', 400));
    }
    updateData.priority = priority;
  }

  // Update todo
  const result = await db.collection('todos').findOneAndUpdate(
    { _id: new ObjectId(id), userId: req.user._id },
    { $set: updateData },
    { returnDocument: 'after' }
  );

  if (!result.value) {
    return next(new APIError('Failed to update todo', 500));
  }

  res.status(200).json({
    status: 'success',
    data: {
      todo: result.value
    }
  });
}));

/**
 * @route   DELETE /api/todos/:id
 * @desc    Delete a todo
 * @access  Private
 */
router.delete('/:id', catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    return next(new APIError('Invalid todo ID', 400));
  }

  const db = getDB();

  // Delete todo
  const result = await db.collection('todos').deleteOne({
    _id: new ObjectId(id),
    userId: req.user._id
  });

  if (result.deletedCount === 0) {
    return next(new APIError('Todo not found', 404));
  }

  res.status(204).json({
    status: 'success',
    data: null
  });
}));

/**
 * @route   PATCH /api/todos/bulk-update
 * @desc    Bulk update todos (for reordering)
 * @access  Private
 */
router.patch('/bulk-update', catchAsync(async (req, res, next) => {
  const { todos } = req.body;

  if (!Array.isArray(todos) || todos.length === 0) {
    return next(new APIError('Please provide an array of todos to update', 400));
  }

  const db = getDB();
  const bulkOps = [];

  // Validate all todo IDs belong to the user
  const todoIds = todos.map(todo => {
    if (!ObjectId.isValid(todo.id)) {
      throw new APIError(`Invalid todo ID: ${todo.id}`, 400);
    }
    return new ObjectId(todo.id);
  });

  const existingTodos = await db.collection('todos').find({
    _id: { $in: todoIds },
    userId: req.user._id
  }).toArray();

  if (existingTodos.length !== todos.length) {
    return next(new APIError('Some todos not found or do not belong to you', 404));
  }

  // Prepare bulk operations
  todos.forEach((todo, index) => {
    const updateData = { 
      order: index,
      updatedAt: new Date()
    };

    if (todo.completed !== undefined) {
      updateData.completed = Boolean(todo.completed);
      if (updateData.completed) {
        updateData.completedAt = new Date();
      } else {
        updateData.completedAt = null;
      }
    }

    bulkOps.push({
      updateOne: {
        filter: { _id: new ObjectId(todo.id), userId: req.user._id },
        update: { $set: updateData }
      }
    });
  });

  // Execute bulk update
  const result = await db.collection('todos').bulkWrite(bulkOps);

  res.status(200).json({
    status: 'success',
    message: `Updated ${result.modifiedCount} todos`,
    data: {
      modifiedCount: result.modifiedCount
    }
  });
}));

/**
 * @route   DELETE /api/todos/completed
 * @desc    Delete all completed todos for the user
 * @access  Private
 */
router.delete('/completed', catchAsync(async (req, res, _next) => {
  const db = getDB();

  const result = await db.collection('todos').deleteMany({
    userId: req.user._id,
    completed: true
  });

  res.status(200).json({
    status: 'success',
    message: `Deleted ${result.deletedCount} completed todos`,
    data: {
      deletedCount: result.deletedCount
    }
  });
}));

export default router;