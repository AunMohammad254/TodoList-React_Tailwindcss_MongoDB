import './App.css'
import React from 'react';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { useAuth } from './hooks/useAuth.jsx';
import AuthScreen from './components/AuthScreen.jsx';
import TodoApp from './components/TodoApp.jsx';
import LoadingSpinner from './components/LoadingSpinner.jsx';

/**
 * Main App Component - Root of the application with authentication
 */
const AppContent = () => {
  const { isLoading, isAuthenticated } = useAuth();

  // Show loading state while checking authentication
  if (isLoading) {
    return <LoadingSpinner />;
  }

  // If user is authenticated, show the TodoApp, otherwise show AuthScreen
  return isAuthenticated ? <TodoApp /> : <AuthScreen />;
};

/**
 * App wrapper with authentication provider
 */
const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};



export default App;