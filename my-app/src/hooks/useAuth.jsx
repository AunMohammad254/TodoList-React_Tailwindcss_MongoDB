/**
 * @fileoverview Authentication Hook
 * @description Custom hook for authentication state management
 * @author TodoList App
 * @version 1.0.0
 */

import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContextDefinition.jsx';

/**
 * Custom hook to access authentication context
 * @description Provides access to authentication state and operations. Must be used within an AuthProvider.
 * @returns {AuthContextValue} Authentication context value containing user state and auth functions
 * @throws {Error} Throws error if used outside of AuthProvider
 * @example
 * ```javascript
 * function LoginForm() {
 *   const { user, login, loading, error } = useAuth();
 *   
 *   const handleSubmit = async (e) => {
 *     e.preventDefault();
 *     await login(email, password);
 *   };
 *   
 *   if (user) {
 *     return React.createElement('div', null, `Welcome, ${user.name}!`);
 *   }
 *   
 *   return React.createElement('form', { onSubmit: handleSubmit },
 *     error && React.createElement('div', { className: 'error' }, error),
 *     React.createElement('button', { disabled: loading },
 *       loading ? 'Signing in...' : 'Sign In'
 *     )
 *   );
 * }
 * ```
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};