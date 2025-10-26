/**
 * TodoApp Component
 * Main todo application component with MongoDB integration
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { useTodos } from '../hooks/useTodos';
import LoadingSpinner from './LoadingSpinner';

/**
 * TodoApp component
 */
const TodoApp = () => {
  const { user, logout } = useAuth();
  const {
    todos,
    loading,
    error,
    statistics,
    loadTodos,
    createTodo,
    updateTodo,
    deleteTodo,
    toggleTodo,
    bulkUpdateTodos,
    deleteCompletedTodos,
    reorderTodos
  } = useTodos();

  // Local state
  const [newTodo, setNewTodo] = useState('');
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [draggedItem, setDraggedItem] = useState(null);

  // Load todos on component mount
  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  /**
   * Filter and search todos
   */
  const filteredTodos = useMemo(() => {
    let filtered = todos;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(todo =>
        todo.text.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    switch (filter) {
      case 'active':
        return filtered.filter(todo => !todo.completed);
      case 'completed':
        return filtered.filter(todo => todo.completed);
      default:
        return filtered;
    }
  }, [todos, filter, searchTerm]);

  /**
   * Handle adding a new todo
   * @param {Event} e - Form submit event
   */
  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;

    try {
      await createTodo(newTodo.trim());
      setNewTodo('');
    } catch (err) {
      console.error('Error adding todo:', err);
    }
  };

  /**
   * Handle editing a todo
   * @param {string} id - Todo ID
   * @param {string} text - Current todo text
   */
  const handleEditStart = (id, text) => {
    setEditingId(id);
    setEditText(text);
  };

  /**
   * Handle saving edited todo
   * @param {string} id - Todo ID
   */
  const handleEditSave = async (id) => {
    if (!editText.trim()) return;

    try {
      await updateTodo(id, { text: editText.trim() });
      setEditingId(null);
      setEditText('');
    } catch (err) {
      console.error('Error updating todo:', err);
    }
  };

  /**
   * Handle canceling edit
   */
  const handleEditCancel = () => {
    setEditingId(null);
    setEditText('');
  };

  /**
   * Handle drag start
   * @param {Event} e - Drag event
   * @param {Object} todo - Todo item
   */
  const handleDragStart = (e, todo) => {
    setDraggedItem(todo);
    e.dataTransfer.effectAllowed = 'move';
  };

  /**
   * Handle drag over
   * @param {Event} e - Drag event
   */
  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  /**
   * Handle drop
   * @param {Event} e - Drop event
   * @param {Object} targetTodo - Target todo item
   */
  const handleDrop = async (e, targetTodo) => {
    e.preventDefault();
    
    if (!draggedItem || draggedItem._id === targetTodo._id) {
      setDraggedItem(null);
      return;
    }

    try {
      const sourceIndex = filteredTodos.findIndex(t => t._id === draggedItem._id);
      const targetIndex = filteredTodos.findIndex(t => t._id === targetTodo._id);
      
      await reorderTodos(sourceIndex, targetIndex);
    } catch (err) {
      console.error('Error reordering todos:', err);
    } finally {
      setDraggedItem(null);
    }
  };

  /**
   * Handle bulk operations
   */
  const handleToggleAll = async () => {
    const allCompleted = todos.every(todo => todo.completed);
    const updates = todos.map(todo => ({
      id: todo._id,
      completed: !allCompleted
    }));
    
    try {
      await bulkUpdateTodos(updates);
    } catch (err) {
      console.error('Error toggling all todos:', err);
    }
  };

  /**
   * Handle clearing completed todos
   */
  const handleClearCompleted = async () => {
    try {
      await deleteCompletedTodos();
    } catch (err) {
      console.error('Error clearing completed todos:', err);
    }
  };

  if (loading && todos.length === 0) {
    return <LoadingSpinner message="Loading your todos..." />;
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-600 via-blue-600 to-cyan-500 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-2xl p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Todo List</h1>
              <p className="text-gray-600">Welcome back, {user?.name}!</p>
            </div>
            <button
              onClick={logout}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Statistics */}
        {statistics && (
          <div className="bg-white rounded-2xl shadow-2xl p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{statistics.total}</div>
                <div className="text-gray-600">Total</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{statistics.active}</div>
                <div className="text-gray-600">Active</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{statistics.completed}</div>
                <div className="text-gray-600">Completed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {statistics.total > 0 ? Math.round((statistics.completed / statistics.total) * 100) : 0}%
                </div>
                <div className="text-gray-600">Progress</div>
              </div>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Main Todo Interface */}
        <div className="bg-white rounded-2xl shadow-2xl p-6">
          {/* Add Todo Form */}
          <form onSubmit={handleAddTodo} className="mb-6">
            <div className="flex gap-2">
              <input
                type="text"
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                placeholder="What needs to be done?"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !newTodo.trim()}
                className="bg-linear-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Add
              </button>
            </div>
          </form>

          {/* Search and Filter */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search todos..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <div className="flex gap-2">
              {['all', 'active', 'completed'].map((filterType) => (
                <button
                  key={filterType}
                  onClick={() => setFilter(filterType)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    filter === filterType
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Bulk Actions */}
          {todos.length > 0 && (
            <div className="flex gap-2 mb-6">
              <button
                onClick={handleToggleAll}
                disabled={loading}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
              >
                {todos.every(todo => todo.completed) ? 'Mark All Active' : 'Mark All Complete'}
              </button>
              {statistics?.completed > 0 && (
                <button
                  onClick={handleClearCompleted}
                  disabled={loading}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  Clear Completed ({statistics.completed})
                </button>
              )}
            </div>
          )}

          {/* Todo List */}
          <div className="space-y-2">
            {filteredTodos.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {searchTerm ? 'No todos match your search.' : 'No todos yet. Add one above!'}
              </div>
            ) : (
              filteredTodos.map((todo) => (
                <div
                  key={todo._id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, todo)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, todo)}
                  className={`flex items-center gap-3 p-4 border rounded-lg transition-all cursor-move ${
                    todo.completed
                      ? 'bg-gray-50 border-gray-200'
                      : 'bg-white border-gray-300 hover:border-purple-300'
                  } ${draggedItem?._id === todo._id ? 'opacity-50' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo._id)}
                    className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
                    disabled={loading}
                  />
                  
                  {editingId === todo._id ? (
                    <div className="flex-1 flex gap-2">
                      <input
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleEditSave(todo._id);
                          if (e.key === 'Escape') handleEditCancel();
                        }}
                        className="flex-1 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-purple-500"
                        autoFocus
                      />
                      <button
                        onClick={() => handleEditSave(todo._id)}
                        className="text-green-600 hover:text-green-700"
                      >
                        ✓
                      </button>
                      <button
                        onClick={handleEditCancel}
                        className="text-red-600 hover:text-red-700"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <>
                      <span
                        className={`flex-1 ${
                          todo.completed ? 'line-through text-gray-500' : 'text-gray-800'
                        }`}
                      >
                        {todo.text}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditStart(todo._id, todo.text)}
                          className="text-blue-600 hover:text-blue-700"
                          disabled={loading}
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => deleteTodo(todo._id)}
                          className="text-red-600 hover:text-red-700"
                          disabled={loading}
                        >
                          🗑️
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Loading Overlay */}
          {loading && todos.length > 0 && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <LoadingSpinner size="lg" color="white" fullScreen={false} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TodoApp;