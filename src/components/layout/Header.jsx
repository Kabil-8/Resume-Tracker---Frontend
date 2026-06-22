import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import {
  MagnifyingGlassIcon,
  XMarkIcon,
  SunIcon,
  MoonIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { setTheme } from '../../store/slices/uiSlice';
import { searchCandidates } from '../../store/slices/candidateSlice';

const Header = () => {
  const dispatch = useDispatch();
  const { theme } = useSelector((state) => state.ui);

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    dispatch(searchCandidates(value));
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    dispatch(setTheme(newTheme));
    localStorage.setItem('theme', newTheme);
  };

  const clearSearch = () => {
    setSearchQuery('');
    dispatch(searchCandidates(''));
  };

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={`max-w-full fixed top-0 right-0 h-16 z-20 backdrop-blur-xl bg-opacity-80 ${
        theme === 'dark'
          ? 'bg-[#0C0F13]/90 border-b border-gray-800'
          : 'bg-white/80 border-b border-gray-200 shadow-md'
      }`}
      style={{
        left: '80px',
        transition: 'left 0.3s ease',
      }}
    >
      <div className="flex items-center justify-between h-full px-6">
        {/* Left side - Brand */}
        <div className="flex items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-2"
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ repeat: Infinity, duration: 6 }}
              className={`p-2 rounded-lg shadow-md ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-600'
                  : 'bg-gradient-to-r from-cyan-400 to-blue-500'
              }`}
            >
              <SparklesIcon className="w-5 h-5 text-white" />
            </motion.div>
            <motion.h1
              whileHover={{ scale: 1.05 }}
              className={`text-xl font-bold tracking-tight ${
                theme === 'dark' ? 'text-white' : 'text-gray-800'
              }`}
            >
              HireFlow
            </motion.h1>
          </motion.div>
        </div>

        {/* Right side - Search & Theme */}
        <div className="flex items-center space-x-4">
          {/* Search */}
          <motion.div
            className="relative"
            whileFocus={{ scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <div
              className={`relative flex items-center transition-all duration-300 ${
                isSearchFocused
                  ? theme === 'dark'
                    ? 'ring-2 ring-cyan-500/30 shadow-lg'
                    : 'ring-2 ring-cyan-400/40 shadow-md'
                  : ''
              } ${
                theme === 'dark'
                  ? 'bg-[#111418] hover:bg-[#191f26]'
                  : 'bg-gray-50 hover:bg-gray-100 border border-gray-200'
              } rounded-full pl-4 pr-2 py-1.5`}
            >
              <MagnifyingGlassIcon
                className={`w-4 h-4 ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}
              />
              <input
                type="text"
                placeholder="Search candidates, skills, tags..."
                value={searchQuery}
                onChange={handleSearch}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 150)}
                className={`ml-2 bg-transparent border-none focus:outline-none focus:ring-0 w-64 ${
                  theme === 'dark'
                    ? 'text-white placeholder-gray-400'
                    : 'text-gray-800 placeholder-gray-500'
                }`}
              />
              {searchQuery && (
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={clearSearch}
                  className={`p-1 rounded-full ${
                    theme === 'dark'
                      ? 'hover:bg-gray-700'
                      : 'hover:bg-gray-200'
                  }`}
                >
                  <XMarkIcon
                    className={`w-4 h-4 ${
                      theme === 'dark'
                        ? 'text-gray-400 hover:text-cyan-400'
                        : 'text-gray-500 hover:text-cyan-600'
                    }`}
                  />
                </motion.button>
              )}
            </div>

            {/* Suggestions */}
            {isSearchFocused && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`absolute top-full mt-2 w-full rounded-xl shadow-lg p-3 z-50 ${
                  theme === 'dark'
                    ? 'bg-[#111418] border border-gray-800'
                    : 'bg-white border border-gray-200 shadow-xl'
                }`}
              >
                <p
                  className={`text-xs font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}
                >
                  Quick filters
                </p>
                <div className="flex flex-wrap gap-2">
                  {['Frontend', 'Backend', 'React', 'Python', 'Senior'].map(
                    (tag) => (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        key={tag}
                        className={`text-xs px-3 py-1 rounded-full cursor-pointer transition-all ${
                          theme === 'dark'
                            ? 'bg-cyan-900/30 text-cyan-300 border border-cyan-700/30 hover:bg-cyan-800/40'
                            : 'bg-cyan-50 text-cyan-700 border border-cyan-100 hover:bg-cyan-100 hover:border-cyan-200'
                        }`}
                        onClick={() => {
                          setSearchQuery(tag);
                          dispatch(searchCandidates(tag));
                          setIsSearchFocused(false);
                        }}
                      >
                        {tag}
                      </motion.button>
                    )
                  )}
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Theme Toggle */}
          <motion.button
            whileHover={{ scale: 1.1, rotate: 10 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            className={`p-2.5 rounded-full transition-all duration-300 flex items-center justify-center ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-cyan-600 to-purple-600 text-white shadow-lg hover:shadow-cyan-500/20'
                : 'bg-gradient-to-r from-cyan-100 to-blue-100 text-cyan-700 shadow-md hover:shadow-lg border border-gray-200'
            }`}
            aria-label="Toggle theme"
          >
            <motion.div
              animate={{ rotate: [0, 180] }}
              transition={{ duration: 0.4 }}
              key={theme}
            >
              {theme === 'dark' ? (
                <SunIcon className="w-5 h-5" />
              ) : (
                <MoonIcon className="w-5 h-5" />
              )}
            </motion.div>
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
};

export default Header;
