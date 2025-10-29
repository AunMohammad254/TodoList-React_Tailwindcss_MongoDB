import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Check } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const ThemeSelector = () => {
  const { currentTheme, themes, changeTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const toggleDropdown = () => setIsOpen(!isOpen);

  return (
    <div className="relative">
      <motion.button
        onClick={toggleDropdown}
        className={`p-3 rounded-lg ${themes[currentTheme].surface} ${themes[currentTheme].text} ${themes[currentTheme].border} border transition-all duration-200 hover:scale-105 ${themes[currentTheme].shadow}`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Palette size={20} />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`absolute top-full mt-2 right-0 ${themes[currentTheme].surface} ${themes[currentTheme].border} border rounded-lg ${themes[currentTheme].shadow} z-50 min-w-[200px]`}
          >
            <div className="p-2">
              <h3 className={`text-sm font-semibold ${themes[currentTheme].text} mb-2 px-2`}>
                Choose Theme
              </h3>
              {Object.entries(themes).map(([key, theme]) => (
                <motion.button
                  key={key}
                  onClick={() => {
                    changeTheme(key);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-lg transition-all duration-200 ${
                    currentTheme === key 
                      ? `bg-gradient-to-r ${theme.primary} text-white` 
                      : `${themes[currentTheme].text} hover:bg-gray-100 dark:hover:bg-gray-700`
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-4 h-4 rounded-full bg-gradient-to-r ${theme.primary}`}></div>
                    <span className="text-sm font-medium">{theme.name}</span>
                  </div>
                  {currentTheme === key && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Check size={16} />
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default ThemeSelector;