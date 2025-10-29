import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const themes = {
  light: {
    name: 'Light',
    primary: 'from-blue-500 to-purple-600',
    secondary: 'from-purple-500 to-pink-500',
    background: 'bg-gray-50',
    surface: 'bg-white',
    text: 'text-gray-900',
    textSecondary: 'text-gray-600',
    border: 'border-gray-200',
    accent: 'bg-blue-500',
    accentHover: 'hover:bg-blue-600',
    shadow: 'shadow-lg',
  },
  dark: {
    name: 'Dark',
    primary: 'from-gray-800 to-gray-900',
    secondary: 'from-purple-900 to-blue-900',
    background: 'bg-gray-900',
    surface: 'bg-gray-800',
    text: 'text-white',
    textSecondary: 'text-gray-300',
    border: 'border-gray-700',
    accent: 'bg-purple-600',
    accentHover: 'hover:bg-purple-700',
    shadow: 'shadow-2xl',
  },
  ocean: {
    name: 'Ocean',
    primary: 'from-cyan-500 to-blue-600',
    secondary: 'from-teal-500 to-cyan-600',
    background: 'bg-slate-50',
    surface: 'bg-white',
    text: 'text-slate-900',
    textSecondary: 'text-slate-600',
    border: 'border-slate-200',
    accent: 'bg-cyan-500',
    accentHover: 'hover:bg-cyan-600',
    shadow: 'shadow-lg',
  },
  sunset: {
    name: 'Sunset',
    primary: 'from-orange-500 to-red-600',
    secondary: 'from-pink-500 to-orange-500',
    background: 'bg-orange-50',
    surface: 'bg-white',
    text: 'text-gray-900',
    textSecondary: 'text-gray-600',
    border: 'border-orange-200',
    accent: 'bg-orange-500',
    accentHover: 'hover:bg-orange-600',
    shadow: 'shadow-lg',
  },
  forest: {
    name: 'Forest',
    primary: 'from-green-600 to-emerald-700',
    secondary: 'from-emerald-500 to-teal-600',
    background: 'bg-green-50',
    surface: 'bg-white',
    text: 'text-gray-900',
    textSecondary: 'text-gray-600',
    border: 'border-green-200',
    accent: 'bg-green-600',
    accentHover: 'hover:bg-green-700',
    shadow: 'shadow-lg',
  }
};

export const ThemeProvider = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState('light');

  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('todolist-theme');
    if (savedTheme && themes[savedTheme]) {
      setCurrentTheme(savedTheme);
    }
  }, []);

  // Save theme to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('todolist-theme', currentTheme);
  }, [currentTheme]);

  const changeTheme = (themeName) => {
    if (themes[themeName]) {
      setCurrentTheme(themeName);
    }
  };

  const value = {
    currentTheme,
    theme: themes[currentTheme],
    themes,
    changeTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};