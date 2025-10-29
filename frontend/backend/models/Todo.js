import mongoose from 'mongoose';

const todoSchema = new mongoose.Schema({
  task: {
    type: String,
    required: [true, 'Task is required'],
    trim: true,
    minlength: [3, 'Task must be at least 3 characters long'],
    maxlength: [500, 'Task cannot exceed 500 characters']
  },
  completed: {
    type: Boolean,
    default: false
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  category: {
    type: String,
    default: 'general'
  },
  dueDate: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Add index for better query performance
todoSchema.index({ completed: 1, createdAt: -1 });

const Todo = mongoose.model('Todo', todoSchema);

export default Todo;