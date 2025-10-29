import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit3, Trash2, Check, X, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';
import { useTheme } from '../contexts/ThemeContext';
import LoadingSpinner, { LoadingOverlay } from './LoadingSpinner';
import ThemeSelector from './ThemeSelector';

const Todos = () => {
    const { theme } = useTheme();
    const [todos, setTodos] = useState([]);
    const [newTodo, setNewTodo] = useState('');
    const [loading, setLoading] = useState(true);
    const [addingTodo, setAddingTodo] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editingText, setEditingText] = useState('');
    const [error, setError] = useState(null);

    // Fetch todos from API
    async function getTodos() {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch('http://localhost:3000/todos');
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            setTodos(data);
        } catch (error) {
            console.error('Error fetching todos:', error);
            setError('Failed to load todos. Please check if the server is running.');
        } finally {
            setLoading(false);
        }
    }

    // Add new todo
    async function addTodo() {
        if (newTodo.trim() === '') {
            Swal.fire({
                icon: 'warning',
                title: 'Empty Task',
                text: 'Please enter a valid todo',
                confirmButtonColor: theme.accent.replace('bg-', '#')
            });
            return;
        }

        if (newTodo.length < 3) {
            Swal.fire({
                icon: 'warning',
                title: 'Too Short',
                text: 'Todo must be at least 3 characters long',
                confirmButtonColor: theme.accent.replace('bg-', '#')
            });
            return;
        }

        try {
            setAddingTodo(true);
            const newTodoField = { task: newTodo.trim(), completed: false };

            const response = await fetch('http://localhost:3000/todos', {
                method: 'POST',
                body: JSON.stringify(newTodoField),
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setTodos(prev => [data, ...prev]);
            setNewTodo('');
            
            // Success feedback
            Swal.fire({
                icon: 'success',
                title: 'Success!',
                text: 'Todo added successfully',
                timer: 1500,
                showConfirmButton: false
            });
        } catch (error) {
            console.error('Error adding todo:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to add todo. Please try again.',
                confirmButtonColor: theme.accent.replace('bg-', '#')
            });
        } finally {
            setAddingTodo(false);
        }
    }

    // Delete todo
    async function deleteTodo(id) {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: theme.accent.replace('bg-', '#'),
            confirmButtonText: 'Yes, delete it!'
        });

        if (!result.isConfirmed) return;

        try {
            const response = await fetch(`http://localhost:3000/todos/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setTodos(data.data);
            
            Swal.fire({
                icon: 'success',
                title: 'Deleted!',
                text: 'Your todo has been deleted.',
                timer: 1500,
                showConfirmButton: false
            });
        } catch (error) {
            console.error('Error deleting todo:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to delete todo. Please try again.',
                confirmButtonColor: theme.accent.replace('bg-', '#')
            });
        }
    }

    // Start editing
    function startEdit(id, currentTask) {
        setEditingId(id);
        setEditingText(currentTask);
    }

    // Cancel editing
    function cancelEdit() {
        setEditingId(null);
        setEditingText('');
    }

    // Save edit
    async function saveEdit(id) {
        if (editingText.trim() === '') {
            Swal.fire({
                icon: 'warning',
                title: 'Empty Task',
                text: 'Task cannot be empty',
                confirmButtonColor: theme.accent.replace('bg-', '#')
            });
            return;
        }

        if (editingText.length < 3) {
            Swal.fire({
                icon: 'warning',
                title: 'Too Short',
                text: 'Task must be at least 3 characters long',
                confirmButtonColor: theme.accent.replace('bg-', '#')
            });
            return;
        }

        try {
            const response = await fetch(`http://localhost:3000/todos/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ task: editingText.trim() }),
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setTodos(prevTodos => 
                prevTodos.map(todo => 
                    todo._id === id ? data : todo
                )
            );
            
            setEditingId(null);
            setEditingText('');
            
            Swal.fire({
                icon: 'success',
                title: 'Updated!',
                text: 'Todo updated successfully',
                timer: 1500,
                showConfirmButton: false
            });
        } catch (error) {
            console.error('Error editing todo:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to update todo. Please try again.',
                confirmButtonColor: theme.accent.replace('bg-', '#')
            });
        }
    }

    // Toggle todo completion
    async function toggleTodo(id) {
        try {
            const response = await fetch(`http://localhost:3000/todos/${id}/toggle`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setTodos(prevTodos => 
                prevTodos.map(todo => 
                    todo._id === id ? data : todo
                )
            );
        } catch (error) {
            console.error('Error toggling todo:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to update todo status. Please try again.',
                confirmButtonColor: theme.accent.replace('bg-', '#')
            });
        }
    }

    // Handle Enter key press
    const handleKeyPress = (e, action, ...args) => {
        if (e.key === 'Enter') {
            action(...args);
        }
    };

    useEffect(() => {
        getTodos();
    }, []);

    if (loading) {
        return (
            <div className={`min-h-screen ${theme.background} flex items-center justify-center`}>
                <LoadingSpinner size="large" text="Loading your todos..." />
            </div>
        );
    }

    return (
        <motion.div 
            className={`min-h-screen bg-gradient-to-br ${theme.primary} p-4 sm:p-6 lg:p-8`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <motion.div 
                    className={`${theme.surface} rounded-2xl ${theme.shadow} p-6 sm:p-8 mb-6`}
                    initial={{ y: -50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <motion.h1 
                            className={`text-3xl sm:text-4xl lg:text-5xl font-bold ${theme.text} text-center sm:text-left`}
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                        >
                            Todo List
                        </motion.h1>
                        <ThemeSelector />
                    </div>
                    
                    {/* Stats */}
                    <motion.div 
                        className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                    >
                        <div className={`text-center p-3 rounded-lg ${theme.background}`}>
                            <div className={`text-2xl font-bold ${theme.text}`}>{todos.length}</div>
                            <div className={`text-sm ${theme.textSecondary}`}>Total</div>
                        </div>
                        <div className={`text-center p-3 rounded-lg ${theme.background}`}>
                            <div className={`text-2xl font-bold text-green-600`}>
                                {todos.filter(todo => todo.completed).length}
                            </div>
                            <div className={`text-sm ${theme.textSecondary}`}>Completed</div>
                        </div>
                        <div className={`text-center p-3 rounded-lg ${theme.background} col-span-2 sm:col-span-1`}>
                            <div className={`text-2xl font-bold text-orange-600`}>
                                {todos.filter(todo => !todo.completed).length}
                            </div>
                            <div className={`text-sm ${theme.textSecondary}`}>Pending</div>
                        </div>
                    </motion.div>
                </motion.div>

                {/* Add Todo Form */}
                <motion.div 
                    className={`${theme.surface} rounded-2xl ${theme.shadow} p-6 mb-6`}
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                >
                    <div className="flex flex-col sm:flex-row gap-4">
                        <input
                            type="text"
                            placeholder="Add a new task..."
                            className={`flex-1 p-4 ${theme.background} ${theme.border} border rounded-xl focus:outline-none focus:ring-2 focus:ring-opacity-50 transition-all duration-200 ${theme.text} placeholder-gray-400`}
                            style={{ focusRingColor: theme.accent.replace('bg-', '') }}
                            onChange={(e) => setNewTodo(e.target.value)}
                            value={newTodo}
                            onKeyPress={(e) => handleKeyPress(e, addTodo)}
                            disabled={addingTodo}
                        />
                        <motion.button 
                            onClick={addTodo}
                            disabled={addingTodo}
                            className={`${theme.accent} ${theme.accentHover} text-white px-6 py-4 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 min-w-[120px] disabled:opacity-50 disabled:cursor-not-allowed`}
                            whileHover={{ scale: addingTodo ? 1 : 1.02 }}
                            whileTap={{ scale: addingTodo ? 1 : 0.98 }}
                        >
                            {addingTodo ? (
                                <LoadingSpinner size="small" text="" />
                            ) : (
                                <>
                                    <Plus size={20} />
                                    <span className="hidden sm:inline">Add Task</span>
                                </>
                            )}
                        </motion.button>
                    </div>
                </motion.div>

                {/* Error Message */}
                <AnimatePresence>
                    {error && (
                        <motion.div
                            className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-2"
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <AlertCircle size={20} />
                            <span>{error}</span>
                            <button 
                                onClick={() => setError(null)}
                                className="ml-auto text-red-500 hover:text-red-700"
                            >
                                <X size={20} />
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Todo List */}
                <motion.div 
                    className={`${theme.surface} rounded-2xl ${theme.shadow} overflow-hidden`}
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                >
                    {todos.length === 0 ? (
                        <motion.div 
                            className="p-12 text-center"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 }}
                        >
                            <div className={`text-6xl mb-4 opacity-20`}>📝</div>
                            <h3 className={`text-xl font-semibold ${theme.text} mb-2`}>No todos yet</h3>
                            <p className={`${theme.textSecondary}`}>Add your first task to get started!</p>
                        </motion.div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            <AnimatePresence>
                                {todos.map((todo, index) => (
                                    <motion.div
                                        key={todo._id}
                                        className={`p-4 sm:p-6 hover:bg-gray-50 transition-colors duration-200`}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        transition={{ duration: 0.3, delay: index * 0.05 }}
                                        layout
                                    >
                                        <div className="flex items-center gap-4">
                                            {/* Checkbox */}
                                            <motion.button
                                                onClick={() => toggleTodo(todo._id)}
                                                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                                                    todo.completed 
                                                        ? 'bg-green-500 border-green-500 text-white' 
                                                        : `border-gray-300 hover:border-green-400`
                                                }`}
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                            >
                                                {todo.completed && (
                                                    <motion.div
                                                        initial={{ scale: 0 }}
                                                        animate={{ scale: 1 }}
                                                        transition={{ duration: 0.2 }}
                                                    >
                                                        <Check size={16} />
                                                    </motion.div>
                                                )}
                                            </motion.button>

                                            {/* Task Content */}
                                            <div className="flex-1 min-w-0">
                                                {editingId === todo._id ? (
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="text"
                                                            value={editingText}
                                                            onChange={(e) => setEditingText(e.target.value)}
                                                            onKeyPress={(e) => handleKeyPress(e, saveEdit, todo._id)}
                                                            className={`flex-1 p-2 ${theme.background} ${theme.border} border rounded-lg focus:outline-none focus:ring-2 focus:ring-opacity-50 ${theme.text}`}
                                                            autoFocus
                                                        />
                                                        <motion.button
                                                            onClick={() => saveEdit(todo._id)}
                                                            className="text-green-600 hover:text-green-700 p-1"
                                                            whileHover={{ scale: 1.1 }}
                                                            whileTap={{ scale: 0.9 }}
                                                        >
                                                            <Check size={18} />
                                                        </motion.button>
                                                        <motion.button
                                                            onClick={cancelEdit}
                                                            className="text-red-600 hover:text-red-700 p-1"
                                                            whileHover={{ scale: 1.1 }}
                                                            whileTap={{ scale: 0.9 }}
                                                        >
                                                            <X size={18} />
                                                        </motion.button>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center justify-between">
                                                        <span 
                                                            className={`${theme.text} text-lg ${
                                                                todo.completed 
                                                                    ? 'line-through opacity-60' 
                                                                    : ''
                                                            } break-words`}
                                                        >
                                                            {todo.task}
                                                        </span>
                                                        
                                                        {/* Action Buttons */}
                                                        <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                                                            <motion.button
                                                                onClick={() => startEdit(todo._id, todo.task)}
                                                                className="text-blue-600 hover:text-blue-700 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                                                                whileHover={{ scale: 1.1 }}
                                                                whileTap={{ scale: 0.9 }}
                                                            >
                                                                <Edit3 size={18} />
                                                            </motion.button>
                                                            <motion.button
                                                                onClick={() => deleteTodo(todo._id)}
                                                                className="text-red-600 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition-colors"
                                                                whileHover={{ scale: 1.1 }}
                                                                whileTap={{ scale: 0.9 }}
                                                            >
                                                                <Trash2 size={18} />
                                                            </motion.button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        
                                        {/* Timestamp */}
                                        <div className={`mt-2 text-sm ${theme.textSecondary} ml-10`}>
                                            {new Date(todo.createdAt).toLocaleDateString('en-US', {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </motion.div>
            </div>
        </motion.div>
    );
}

export default Todos