import React from 'react';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { SunIcon, MoonIcon } from '@heroicons/react/24/outline';
import { setTheme } from '../../store/slices/uiSlice';  // ✅ import it

const ThemeToggle = () => {
  const dispatch = useDispatch();
  const { theme } = useSelector((state) => state.ui);

  React.useEffect(() => {
    // Load theme from localStorage on component mount
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme && savedTheme !== theme) {
      dispatch(setTheme(savedTheme));
    }

    // Apply theme to document
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.body.style.backgroundColor =
      theme === 'dark'
        ? 'rgb(15, 23, 42)'
        : 'rgb(248, 250, 252)';
  }, [theme, dispatch]);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    dispatch(setTheme(newTheme)); // ✅ use Redux action only
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={toggleTheme}
      className={`relative p-2 rounded-lg transition-colors border ${
        theme === 'dark'
          ? 'bg-white/10 hover:bg-white/20 border-white/20'
          : 'bg-gray-200 hover:bg-gray-300 border-gray-300'
      }`}
    >
      <motion.div
        initial={false}
        animate={{ rotate: theme === 'dark' ? 0 : 180 }}
        transition={{ duration: 0.3 }}
      >
        {theme === 'dark' ? (
          <MoonIcon className="w-5 h-5 text-indigo-300" />
        ) : (
          <SunIcon className="w-5 h-5 text-yellow-400" />
        )}
      </motion.div>
    </motion.button>
  );
};

export default ThemeToggle;
