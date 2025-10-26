/**
 * @fileoverview Custom hook for managing todos
 * @description Provides comprehensive todo state management and CRUD operations with MongoDB backend
 * @author TodoList App
 * @version 1.0.0
 */

import { useState, useEffect, useCallback } from 'react';
import { todoAPI } from '../services/api.js';

/**
 * @typedef {Object} Todo
 * @property {string} _id - Unique todo identifier
 * @property {string} text - Todo text content
 * @property {boolean} completed - Whether the todo is completed
 * @property {string} userId - ID of the user who owns this todo
 * @property {string} createdAt - ISO string of todo creation date
 * @property {string} updatedAt - ISO string of last update date
 * @property {number} [order] - Optional order for sorting todos
 */

/**
 * @typedef {Object} TodoStatistics
 * @property {number} total - Total number of todos
 * @property {number} completed - Number of completed todos
 * @property {number} active - Number of active (incomplete) todos
 */

/**
 * @typedef {Object} TodoFilters
 * @property {string} [filter] - Filter type: 'all', 'active', 'completed'
 * @property {string} [search] - Search query to filter todos by text
 * @property {number} [page] - Page number for pagination
 * @property {number} [limit] - Number of todos per page
 */

/**
 * @typedef {Object} UseTodosReturn
 * @property {Todo[]} todos - Array of todos
 * @property {boolean} loading - Whether a todo operation is in progress
 * @property {string|null} error - Current error message or null if no error
 * @property {TodoStatistics} statistics - Todo statistics (total, completed, active)
 * @property {Function} loadTodos - Function to load todos with optional filters
 * @property {Function} createTodo - Function to create a new todo
 * @property {Function} updateTodo - Function to update an existing todo
 * @property {Function} deleteTodo - Function to delete a todo
 * @property {Function} toggleTodo - Function to toggle todo completion status
 * @property {Function} bulkUpdateTodos - Function to update multiple todos
 * @property {Function} deleteCompletedTodos - Function to delete all completed todos
 * @property {Function} reorderTodos - Function to reorder todos
 * @property {Function} clearError - Function to clear current error state
 */

/**
 * Custom hook for managing todos with comprehensive CRUD operations
 * @description Provides todo state management, CRUD operations, filtering, search, and statistics
 * @param {Object} [options={}] - Hook configuration options
 * @param {boolean} [options.autoLoad=true] - Whether to automatically load todos on mount
 * @param {TodoFilters} [options.defaultFilters] - Default filters to apply
 * @returns {UseTodosReturn} Object containing todos state and management functions
 * @example
 * ```javascript
 * function TodoList() {
 *   const {
 *     todos,
 *     loading,
 *     error,
 *     statistics,
 *     loadTodos,
 *     createTodo,
 *     updateTodo,
 *     deleteTodo,
 *     toggleTodo
 *   } = useTodos();
 *   
 *   const handleAddTodo = async (text) => {
 *     try {
 *       await createTodo(text);
 *     } catch (error) {
 *       console.error('Failed to create todo:', error);
 *     }
 *   };
 *   
 *   return React.createElement('div', null,
 *     React.createElement('div', null, `Total: ${statistics.total}, Completed: ${statistics.completed}`),
 *     loading && React.createElement('div', null, 'Loading...'),
 *     error && React.createElement('div', { className: 'error' }, error),
 *     todos.map(todo => 
 *       React.createElement('div', { key: todo._id },
 *         React.createElement('input', {
 *           type: 'checkbox',
 *           checked: todo.completed,
 *           onChange: () => toggleTodo(todo._id)
 *         }),
 *         todo.text,
 *         React.createElement('button', { onClick: () => deleteTodo(todo._id) }, 'Delete')
 *       )
 *     )
 *   );
 * }
 * ```
 */
export const useTodos = ({ autoLoad = true } = {}) => {
  const [todos, setTodos] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0
  });

  /**
   * Clear error state
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Load todos from the backend
   * @param {Object} params - Query parameters
   */
  const loadTodos = useCallback(async (params = {}) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await todoAPI.getTodos(params);
      setTodos(response.todos || []);
      setStats(response.stats || { total: 0, completed: 0, pending: 0 });
    } catch (error) {
      console.error('Failed to load todos:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Create a new todo
   * @param {Object} todoData - Todo creation data
   * @returns {Promise<Object>} Created todo
   */
  const createTodo = useCallback(async (todoData) => {
    setError(null);

    try {
      const newTodo = await todoAPI.createTodo(todoData);
      
      // Optimistically update the state
      setTodos(prevTodos => [newTodo.todo, ...prevTodos]);
      setStats(prevStats => ({
        ...prevStats,
        total: prevStats.total + 1,
        pending: prevStats.pending + 1
      }));

      return newTodo.todo;
    } catch (error) {
      console.error('Failed to create todo:', error);
      setError(error.message);
      throw error;
    }
  }, []);

  /**
   * Update an existing todo
   * @param {string} id - Todo ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} Updated todo
   */
  const updateTodo = useCallback(async (id, updateData) => {
    setError(null);

    try {
      const updatedTodo = await todoAPI.updateTodo(id, updateData);
      
      // Update the todo in state
      setTodos(prevTodos => 
        prevTodos.map(todo => 
          todo._id === id ? updatedTodo.todo : todo
        )
      );

      // Update stats if completion status changed
      if ('completed' in updateData) {
        setStats(prevStats => {
          const completedDelta = updateData.completed ? 1 : -1;
          return {
            ...prevStats,
            completed: prevStats.completed + completedDelta,
            pending: prevStats.pending - completedDelta
          };
        });
      }

      return updatedTodo.todo;
    } catch (error) {
      console.error('Failed to update todo:', error);
      setError(error.message);
      throw error;
    }
  }, []);

  /**
   * Delete a todo
   * @param {string} id - Todo ID
   */
  const deleteTodo = useCallback(async (id) => {
    setError(null);

    try {
      await todoAPI.deleteTodo(id);
      
      // Find the todo to determine if it was completed
      const todoToDelete = todos.find(todo => todo._id === id);
      
      // Remove from state
      setTodos(prevTodos => prevTodos.filter(todo => todo._id !== id));
      
      // Update stats
      if (todoToDelete) {
        setStats(prevStats => ({
          ...prevStats,
          total: prevStats.total - 1,
          completed: todoToDelete.completed ? prevStats.completed - 1 : prevStats.completed,
          pending: todoToDelete.completed ? prevStats.pending : prevStats.pending - 1
        }));
      }
    } catch (error) {
      console.error('Failed to delete todo:', error);
      setError(error.message);
      throw error;
    }
  }, [todos]);

  /**
   * Toggle todo completion status
   * @param {string} id - Todo ID
   */
  const toggleTodo = useCallback(async (id) => {
    const todo = todos.find(t => t._id === id);
    if (!todo) return;

    await updateTodo(id, { completed: !todo.completed });
  }, [todos, updateTodo]);

  /**
   * Bulk update todos (for reordering)
   * @param {Array} todoUpdates - Array of todo updates
   */
  const bulkUpdateTodos = useCallback(async (todoUpdates) => {
    setError(null);

    try {
      await todoAPI.bulkUpdateTodos(todoUpdates);
      
      // Reload todos to get the updated order
      await loadTodos();
    } catch (error) {
      console.error('Failed to bulk update todos:', error);
      setError(error.message);
      throw error;
    }
  }, [loadTodos]);

  /**
   * Delete all completed todos
   */
  const deleteCompletedTodos = useCallback(async () => {
    setError(null);

    try {
      const response = await todoAPI.deleteCompletedTodos();
      
      // Remove completed todos from state
      setTodos(prevTodos => prevTodos.filter(todo => !todo.completed));
      
      // Update stats
      setStats(prevStats => ({
        ...prevStats,
        total: prevStats.pending,
        completed: 0
      }));

      return response;
    } catch (error) {
      console.error('Failed to delete completed todos:', error);
      setError(error.message);
      throw error;
    }
  }, []);

  /**
   * Reorder todos
   * @param {Array} reorderedTodos - Todos in new order
   */
  const reorderTodos = useCallback(async (reorderedTodos) => {
    // Optimistically update the UI
    setTodos(reorderedTodos);

    try {
      // Create bulk update payload with new order
      const todoUpdates = reorderedTodos.map((todo, index) => ({
        id: todo._id,
        order: index
      }));

      await bulkUpdateTodos(todoUpdates);
    } catch (error) {
      // Revert on error
      await loadTodos();
      throw error;
    }
  }, [bulkUpdateTodos, loadTodos]);

  /**
   * Filter todos by status
   * @param {string} filter - Filter type ('all', 'active', 'completed')
   * @returns {Array} Filtered todos
   */
  const getFilteredTodos = useCallback((filter = 'all') => {
    switch (filter) {
      case 'active':
        return todos.filter(todo => !todo.completed);
      case 'completed':
        return todos.filter(todo => todo.completed);
      default:
        return todos;
    }
  }, [todos]);

  /**
   * Search todos by text
   * @param {string} searchText - Search query
   * @returns {Array} Matching todos
   */
  const searchTodos = useCallback((searchText) => {
    if (!searchText.trim()) return todos;
    
    const query = searchText.toLowerCase();
    return todos.filter(todo => 
      todo.text.toLowerCase().includes(query) ||
      (todo.description && todo.description.toLowerCase().includes(query))
    );
  }, [todos]);

  // Auto-load todos on mount if enabled
  useEffect(() => {
    if (autoLoad) {
      loadTodos();
    }
  }, [autoLoad, loadTodos]);

  return {
    // State
    todos,
    isLoading,
    error,
    stats,

    // Operations
    loadTodos,
    createTodo,
    updateTodo,
    deleteTodo,
    toggleTodo,
    bulkUpdateTodos,
    deleteCompletedTodos,
    reorderTodos,

    // Utilities
    getFilteredTodos,
    searchTodos,
    clearError
  };
};