import Todo from '../models/Todo.js';

// Get all todos
export const getTodos = async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.status(200).json(todos);
  } catch (error) {
    console.error('Error fetching todos:', error);
    res.status(500).json({ 
      error: 'Failed to fetch todos',
      message: error.message 
    });
  }
};

// Create a new todo
export const createTodo = async (req, res) => {
  try {
    const { task, priority, category, dueDate } = req.body;

    if (!task || task.trim() === '') {
      return res.status(400).json({ 
        error: 'Task is required' 
      });
    }

    if (task.length < 3) {
      return res.status(400).json({ 
        error: 'Task must be at least 3 characters long' 
      });
    }

    const newTodo = new Todo({
      task: task.trim(),
      priority: priority || 'medium',
      category: category || 'general',
      dueDate: dueDate || null
    });

    const savedTodo = await newTodo.save();
    res.status(201).json(savedTodo);
  } catch (error) {
    console.error('Error creating todo:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: error.errors 
      });
    }
    
    res.status(500).json({ 
      error: 'Failed to create todo',
      message: error.message 
    });
  }
};

// Update a todo
export const updateTodo = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Validate task if it's being updated
    if (updates.task !== undefined) {
      if (!updates.task || updates.task.trim() === '') {
        return res.status(400).json({ 
          error: 'Task cannot be empty' 
        });
      }
      
      if (updates.task.length < 3) {
        return res.status(400).json({ 
          error: 'Task must be at least 3 characters long' 
        });
      }
      
      updates.task = updates.task.trim();
    }

    const updatedTodo = await Todo.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    if (!updatedTodo) {
      return res.status(404).json({ 
        error: 'Todo not found' 
      });
    }

    res.status(200).json(updatedTodo);
  } catch (error) {
    console.error('Error updating todo:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: error.errors 
      });
    }
    
    if (error.name === 'CastError') {
      return res.status(400).json({ 
        error: 'Invalid todo ID' 
      });
    }
    
    res.status(500).json({ 
      error: 'Failed to update todo',
      message: error.message 
    });
  }
};

// Delete a todo
export const deleteTodo = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedTodo = await Todo.findByIdAndDelete(id);

    if (!deletedTodo) {
      return res.status(404).json({ 
        error: 'Todo not found' 
      });
    }

    // Return all remaining todos after deletion
    const remainingTodos = await Todo.find().sort({ createdAt: -1 });
    
    res.status(200).json({ 
      message: 'Todo deleted successfully',
      data: remainingTodos 
    });
  } catch (error) {
    console.error('Error deleting todo:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({ 
        error: 'Invalid todo ID' 
      });
    }
    
    res.status(500).json({ 
      error: 'Failed to delete todo',
      message: error.message 
    });
  }
};

// Toggle todo completion status
export const toggleTodo = async (req, res) => {
  try {
    const { id } = req.params;

    const todo = await Todo.findById(id);
    
    if (!todo) {
      return res.status(404).json({ 
        error: 'Todo not found' 
      });
    }

    todo.completed = !todo.completed;
    const updatedTodo = await todo.save();

    res.status(200).json(updatedTodo);
  } catch (error) {
    console.error('Error toggling todo:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({ 
        error: 'Invalid todo ID' 
      });
    }
    
    res.status(500).json({ 
      error: 'Failed to toggle todo',
      message: error.message 
    });
  }
};