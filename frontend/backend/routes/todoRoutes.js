import express from 'express';
import {
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  toggleTodo
} from '../controllers/todoController.js';

const router = express.Router();

// GET /todos - Get all todos
router.get('/', getTodos);

// POST /todos - Create a new todo
router.post('/', createTodo);

// PUT /todos/:id - Update a todo
router.put('/:id', updateTodo);

// DELETE /todos/:id - Delete a todo
router.delete('/:id', deleteTodo);

// PATCH /todos/:id/toggle - Toggle todo completion status
router.patch('/:id/toggle', toggleTodo);

export default router;