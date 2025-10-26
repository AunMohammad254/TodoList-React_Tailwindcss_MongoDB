import React, { useState, useEffect } from 'react';
import { Check, Plus, Trash2, Edit2, X, GripVertical, LogOut, CheckCircle } from 'lucide-react';

// Main App Component - This is the root of our application
const App = () => {
  // State to track if user is logged in and which screen to show
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // On component mount, check if there's a logged-in user saved in storage
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const authResult = await window.storage.get('currentUser');
        if (authResult && authResult.value) {
          setCurrentUser(JSON.parse(authResult.value));
        }
      } catch (error) {
        console.log('No user logged in');
      }
      setIsLoading(false);
    };
    checkAuth();
  }, []);

  // Function to handle successful login - saves user data and updates state
  const handleLogin = async (user) => {
    await window.storage.set('currentUser', JSON.stringify(user));
    setCurrentUser(user);
  };

  // Function to handle logout - clears user data
  const handleLogout = async () => {
    await window.storage.delete('currentUser');
    setCurrentUser(null);
  };

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-white"></div>
      </div>
    );
  }

  // If user is logged in, show the TodoApp, otherwise show AuthScreen
  return currentUser ? (
    <TodoApp user={currentUser} onLogout={handleLogout} />
  ) : (
    <AuthScreen onLogin={handleLogin} />
  );
};

// Authentication Screen Component - Handles login and signup
const AuthScreen = ({ onLogin }) => {
  const [isSignup, setIsSignup] = useState(false);
  const [formData, setFormData] = useState({ username: '', password: '', name: '' });
  const [error, setError] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);

  // Handle form submission for both login and signup
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate that fields aren't empty
    if (!formData.username || !formData.password || (isSignup && !formData.name)) {
      setError('Please fill in all fields');
      return;
    }

    try {
      if (isSignup) {
        // For signup: Check if username already exists
        try {
          await window.storage.get(`user:${formData.username}`);
          setError('Username already exists');
          return;
        } catch {
          // Username doesn't exist, which is what we want for signup
          const newUser = {
            username: formData.username,
            password: formData.password,
            name: formData.name,
            createdAt: new Date().toISOString()
          };
          // Save the new user to storage
          await window.storage.set(`user:${formData.username}`, JSON.stringify(newUser));
          onLogin(newUser);
        }
      } else {
        // For login: Check if user exists and password matches
        try {
          const userResult = await window.storage.get(`user:${formData.username}`);
          const user = JSON.parse(userResult.value);
          if (user.password === formData.password) {
            onLogin(user);
          } else {
            setError('Invalid username or password');
          }
        } catch {
          setError('Invalid username or password');
        }
      }
    } catch (error) {
      setError('An error occurred. Please try again.');
    }
  };

  // Toggle between login and signup with animation
  const toggleMode = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setIsSignup(!isSignup);
      setError('');
      setFormData({ username: '', password: '', name: '' });
      setIsAnimating(false);
    }, 300);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center p-4">
      <div className={`bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 transform transition-all duration-300 ${isAnimating ? 'scale-95 opacity-0' : 'scale-100 opacity-100'}`}>
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-linear-to-br from-purple-500 to-blue-500 rounded-full mb-4 animate-pulse">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">TaskFlow</h1>
          <p className="text-gray-600">Organize your life, one task at a time</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <div className="animate-fadeIn">
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                placeholder="John Doe"
              />
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              placeholder="username"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm animate-shake">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-linear-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transform hover:scale-105 transition-all duration-200 shadow-lg"
          >
            {isSignup ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={toggleMode}
            className="text-purple-600 hover:text-purple-700 font-medium transition-colors"
          >
            {isSignup ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
          </button>
        </div>
      </div>
    </div>
  );
};

// Main Todo App Component - The dashboard where users manage their tasks
const TodoApp = ({ user, onLogout }) => {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [draggedItem, setDraggedItem] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user's todos from storage when component mounts
  useEffect(() => {
    loadTodos();
  }, [user]);

  // Function to load todos from persistent storage
  const loadTodos = async () => {
    try {
      const todosResult = await window.storage.get(`todos:${user.username}`);
      if (todosResult && todosResult.value) {
        setTodos(JSON.parse(todosResult.value));
      }
    } catch (error) {
      console.log('No todos found, starting fresh');
    }
    setIsLoading(false);
  };

  // Function to save todos to persistent storage
  const saveTodos = async (updatedTodos) => {
    await window.storage.set(`todos:${user.username}`, JSON.stringify(updatedTodos));
    setTodos(updatedTodos);
  };

  // Add a new todo to the list
  const handleAddTodo = async () => {
    if (newTodo.trim()) {
      const todo = {
        id: Date.now().toString(),
        text: newTodo,
        completed: false,
        createdAt: new Date().toISOString()
      };
      const updatedTodos = [...todos, todo];
      await saveTodos(updatedTodos);
      setNewTodo('');
    }
  };

  // Toggle todo completion status
  const handleToggleComplete = async (id) => {
    const updatedTodos = todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    await saveTodos(updatedTodos);
  };

  // Delete a todo
  const handleDeleteTodo = async (id) => {
    const updatedTodos = todos.filter(todo => todo.id !== id);
    await saveTodos(updatedTodos);
  };

  // Start editing a todo
  const handleStartEdit = (todo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
  };

  // Save edited todo
  const handleSaveEdit = async (id) => {
    if (editText.trim()) {
      const updatedTodos = todos.map(todo =>
        todo.id === id ? { ...todo, text: editText } : todo
      );
      await saveTodos(updatedTodos);
      setEditingId(null);
      setEditText('');
    }
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  // Drag and drop handlers for reordering todos
  const handleDragStart = (e, index) => {
    setDraggedItem(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedItem === null || draggedItem === index) return;

    const updatedTodos = [...todos];
    const draggedTodo = updatedTodos[draggedItem];
    updatedTodos.splice(draggedItem, 1);
    updatedTodos.splice(index, 0, draggedTodo);
    
    setTodos(updatedTodos);
    setDraggedItem(index);
  };

  const handleDragEnd = async () => {
    if (draggedItem !== null) {
      await saveTodos(todos);
    }
    setDraggedItem(null);
  };

  // Calculate statistics for the dashboard
  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    pending: todos.filter(t => !t.completed).length
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      {/* Header with user info and logout */}
      <header className="bg-white shadow-md">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-linear-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">{user.name.charAt(0).toUpperCase()}</span>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800">Welcome back, {user.name}!</h2>
              <p className="text-sm text-gray-500">@{user.username}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center space-x-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all transform hover:scale-105"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Total Tasks</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Completed</p>
                <p className="text-3xl font-bold text-green-600 mt-1">{stats.completed}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Check className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 transform hover:scale-105 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Pending</p>
                <p className="text-3xl font-bold text-orange-600 mt-1">{stats.pending}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-orange-600 font-bold">!</span>
              </div>
            </div>
          </div>
        </div>

        {/* Add Todo Input */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex space-x-3">
            <input
              type="text"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddTodo()}
              placeholder="What needs to be done?"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            />
            <button
              onClick={handleAddTodo}
              className="px-6 py-3 bg-linear-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transform hover:scale-105 transition-all flex items-center space-x-2 shadow-lg"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>
        </div>

        {/* Todo List */}
        <div className="space-y-3">
          {todos.length === 0 ? (
            <div className="bg-white rounded-xl shadow-md p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No tasks yet</h3>
              <p className="text-gray-500">Add your first task to get started!</p>
            </div>
          ) : (
            todos.map((todo, index) => (
              <div
                key={todo.id}
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={`bg-white rounded-xl shadow-md p-4 transition-all transform hover:shadow-lg cursor-move ${
                  draggedItem === index ? 'opacity-50 scale-95' : 'opacity-100 scale-100'
                } ${todo.completed ? 'bg-gray-50' : ''}`}
              >
                <div className="flex items-center space-x-3">
                  <GripVertical className="w-5 h-5 text-gray-400 shrink-0" />
                  
                  <button
                    onClick={() => handleToggleComplete(todo.id)}
                    className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                      todo.completed
                        ? 'bg-green-500 border-green-500'
                        : 'border-gray-300 hover:border-purple-500'
                    }`}
                  >
                    {todo.completed && <Check className="w-4 h-4 text-white" />}
                  </button>

                  {editingId === todo.id ? (
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSaveEdit(todo.id)}
                      className="flex-1 px-3 py-2 border border-purple-500 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      autoFocus
                    />
                  ) : (
                    <span
                      className={`flex-1 text-gray-800 ${
                        todo.completed ? 'line-through text-gray-500' : ''
                      }`}
                    >
                      {todo.text}
                    </span>
                  )}

                  <div className="flex items-center space-x-2 shrink-0">
                    {editingId === todo.id ? (
                      <>
                        <button
                          onClick={() => handleSaveEdit(todo.id)}
                          className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="p-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleStartEdit(todo)}
                          className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all transform hover:scale-110"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTodo(todo.id)}
                          className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all transform hover:scale-110"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default App;