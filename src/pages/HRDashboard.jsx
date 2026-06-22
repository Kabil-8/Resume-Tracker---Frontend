import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  UsersIcon,
  ClipboardDocumentListIcon,
  ClockIcon,
  TrophyIcon,
  DocumentChartBarIcon,
  ArrowTrendingUpIcon,
  DocumentTextIcon,
  UserGroupIcon,
  CogIcon,
  ChartBarIcon,
  BriefcaseIcon,
  UserIcon,
  ArrowPathIcon,
  CalendarIcon,
  EnvelopeIcon,
  EyeIcon,
  ArrowUpRightIcon,
  PhoneIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  BellIcon
} from '@heroicons/react/24/outline';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, AreaChart, Area } from 'recharts';
import { fetchCandidates, fetchInterviews } from '../store/slices/candidateSlice';

// ====================================================================================
// Custom Tooltip Component
// ====================================================================================
const CustomTooltip = ({ active, payload, label, darkMode }) => {
  if (active && payload && payload.length) {
    return (
      <div className={`p-3 rounded-lg shadow-lg border ${
        darkMode 
          ? 'bg-gray-800 border-gray-700 text-white' 
          : 'bg-white border-gray-200 text-gray-900'
      }`}>
        <p className="font-semibold">{label}</p>
        {payload.map((entry, index) => (
          <p key={`item-${index}`} style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// ====================================================================================
// StatsCard Component
// ====================================================================================
const StatsCard = ({ title, value, icon: Icon, color, change, changeType, darkMode, onClick }) => {
  const getChangeColor = (type) => {
    switch (type) {
      case "positive":
        return darkMode ? "text-green-400" : "text-green-600";
      case "negative":
        return darkMode ? "text-red-400" : "text-red-600";
      default:
        return darkMode ? "text-gray-400" : "text-gray-600";
    }
  };

  const getTrendSymbol = (type) => {
    switch (type) {
      case "positive":
        return "▲";
      case "negative":
        return "▼";
      default:
        return "•";
    }
  };

  const colorClasses = {
    blue: darkMode ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-600',
    green: darkMode ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-600',
    amber: darkMode ? 'bg-amber-900/30 text-amber-400' : 'bg-amber-100 text-amber-600',
    purple: darkMode ? 'bg-purple-900/30 text-purple-400' : 'bg-purple-100 text-purple-600',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.05, y: -4 }}
      transition={{ duration: 0.3 }}
      className={`p-6 rounded-xl border transition-all cursor-pointer ${
        darkMode
          ? 'bg-gray-800/80 border-gray-700 backdrop-blur-sm hover:border-blue-500'
          : 'bg-white/80 border-gray-200 backdrop-blur-sm hover:border-blue-400'
      } shadow-lg hover:shadow-xl`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between gap-4">
        {/* Left Side - Text */}
        <div className="flex-1">
          <p className={`text-xs ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{title}</p>
          <h3 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            {value}
          </h3>
          {change && (
            <p className={`text-xs flex items-center gap-1 mt-1 ${getChangeColor(changeType || "neutral")}`}>
              <span>{getTrendSymbol(changeType)}</span> {change}
            </p>
          )}
        </div>

        {/* Right Side - Icon */}
        <motion.div
          whileHover={{ scale: 1.1, rotate: 6 }}
          className={`p-3 rounded-xl ${colorClasses[color]}`}
        >
          <Icon className="w-6 h-6" />
        </motion.div>
      </div>
    </motion.div>
  );
};

// ====================================================================================
// ActivityChart Component
// ====================================================================================
const ActivityChart = ({ type, darkMode, data, monthlyData }) => {
  // Prepare bar chart data with real values
  const barData = useMemo(() => {
    if (!monthlyData || monthlyData.length === 0) {
      return [
        { name: 'Jan', applications: 0, shortlisted: 0, rejected: 0 },
        { name: 'Feb', applications: 0, shortlisted: 0, rejected: 0 },
        { name: 'Mar', applications: 0, shortlisted: 0, rejected: 0 },
        { name: 'Apr', applications: 0, shortlisted: 0, rejected: 0 },
        { name: 'May', applications: 0, shortlisted: 0, rejected: 0 },
        { name: 'Jun', applications: 0, shortlisted: 0, rejected: 0 },
      ];
    }
    
    return monthlyData.map(month => ({
      name: month.month,
      applications: month.applications,
      shortlisted: month.shortlisted,
      rejected: month.rejected,
    }));
  }, [monthlyData]);

  // Prepare pie chart data with real values
  const pieData = useMemo(() => [
    { name: 'Shortlisted', value: data.shortlisted, color: '#10B981' },
    { name: 'Pending', value: data.pending, color: '#F59E0B' },
    { name: 'Rejected', value: data.rejected, color: '#EF4444' },
    { name: 'Hired', value: data.hired, color: '#8B5CF6' },
  ], [data]);

  if (type === 'pie') {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={pieData}
            cx="50%"
            cy="50%"
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            labelLine={false}
          >
            {pieData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip darkMode={darkMode} />} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={barData}>
        <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"} />
        <XAxis 
          dataKey="name" 
          stroke={darkMode ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)"} 
        />
        <YAxis 
          stroke={darkMode ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)"} 
        />
        <Tooltip content={<CustomTooltip darkMode={darkMode} />} />
        <Legend />
        <Bar dataKey="applications" fill="#6366F1" radius={[4, 4, 0, 0]} />
        <Bar dataKey="shortlisted" fill="#10B981" radius={[4, 4, 0, 0]} />
        <Bar dataKey="rejected" fill="#EF4444" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};

// QuickActionButton component for reusable buttons
const QuickActionButton = ({ icon: Icon, text, color, onClick }) => {
  const { theme } = useSelector((state) => state.ui);
  const isDarkMode = theme === 'dark';

  const baseClasses = `p-3 rounded-xl flex flex-col items-center justify-center transition-all duration-300 transform-gpu cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2`;
  const darkModeClasses = `bg-gray-800/60 text-white hover:bg-gray-700/80 border border-gray-700/60 hover:border-blue-500 focus:ring-blue-500`;
  const lightModeClasses = `bg-white text-gray-900 hover:bg-gray-100 border border-gray-200 hover:border-blue-400 focus:ring-blue-400`;

  const colorClasses = {
    blue: isDarkMode ? 'text-blue-400' : 'text-blue-600',
    green: isDarkMode ? 'text-green-400' : 'text-green-600',
    amber: isDarkMode ? 'text-amber-400' : 'text-amber-600',
    purple: isDarkMode ? 'text-purple-400' : 'text-purple-600',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.95 }}
      className={`${baseClasses} ${isDarkMode ? darkModeClasses : lightModeClasses}`}
      onClick={onClick}
      aria-label={text}
    >
      <Icon className={`w-6 h-6 mb-1 ${colorClasses[color]}`} />
      <span className={`text-xs font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>
        {text}
      </span>
    </motion.button>
  );
};

// Badge component
const Badge = ({ children, variant = 'default', size = 'md', className = '' }) => {
  const { theme } = useSelector((state) => state.ui);
  const isDarkMode = theme === 'dark';
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2 py-1',
    lg: 'text-sm px-3 py-1.5'
  };
  
  const variantClasses = {
    default: isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700',
    primary: isDarkMode ? 'bg-blue-900 text-blue-200' : 'bg-blue-100 text-blue-700',
    success: isDarkMode ? 'bg-green-900 text-green-200' : 'bg-green-100 text-green-700',
    warning: isDarkMode ? 'bg-amber-900 text-amber-200' : 'bg-amber-100 text-amber-700',
    danger: isDarkMode ? 'bg-red-900 text-red-200' : 'bg-red-100 text-red-700',
    purple: isDarkMode ? 'bg-purple-900 text-purple-200' : 'bg-purple-100 text-purple-700',
    pink: isDarkMode ? 'bg-pink-900 text-pink-200' : 'bg-pink-100 text-pink-700'
  };
  
  return (
    <span className={`rounded-full inline-flex items-center ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
};

// ProgressBar component
const ProgressBar = ({ value, color = 'blue', showTooltip = false, className = '' }) => {
  const { theme } = useSelector((state) => state.ui);
  const isDarkMode = theme === 'dark';
  const colorClasses = {
    blue: isDarkMode ? 'bg-blue-600' : 'bg-blue-500',
    green: isDarkMode ? 'bg-green-600' : 'bg-green-500',
    red: isDarkMode ? 'bg-red-600' : 'bg-red-500',
    amber: isDarkMode ? 'bg-amber-600' : 'bg-amber-500',
    purple: isDarkMode ? 'bg-purple-600' : 'bg-purple-500',
    pink: isDarkMode ? 'bg-pink-600' : 'bg-pink-500'
  };
  
  return (
    <div className="relative">
      <div className={`w-full ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2 ${className}`}>
        <div 
          className={`h-2 rounded-full ${colorClasses[color]}`}
          style={{ width: `${value}%` }}
        ></div>
      </div>
      {showTooltip && (
        <div className={`absolute -top-7 left-1/2 transform -translate-x-1/2 px-2 py-1 rounded-md text-xs ${
          isDarkMode ? 'bg-gray-700 text-white' : 'bg-white text-gray-800 shadow-md'
        }`}>
          {value}%
        </div>
      )}
    </div>
  );
};

// TeamPerformanceTable component
const TeamPerformanceTable = () => {
  const { theme } = useSelector((state) => state.ui);
  const { candidates } = useSelector((state) => state.candidates);
  const isDarkMode = theme === 'dark';
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  
  // Calculate team performance from candidates data
  const teamPerformance = useMemo(() => {
    const teams = {};
    
    candidates.forEach(candidate => {
      const role = candidate.role || 'Other';
      if (!teams[role]) {
        teams[role] = {
          team: role,
          headcount: 0,
          openRoles: Math.floor(Math.random() * 5),
          turnover: `${Math.floor(Math.random() * 15)}%`,
          engagement: `${Math.floor(Math.random() * 40) + 60}%`,
          hiringProgress: Math.floor(Math.random() * 100)
        };
      }
      
      teams[role].headcount += 1;
    });
    
    return Object.values(teams);
  }, [candidates]);
  
  // Sort function
  const sortedData = useMemo(() => {
    let sortableItems = [...teamPerformance];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [teamPerformance, sortConfig]);
  
  // Pagination
  const pageCount = Math.ceil(sortedData.length / itemsPerPage);
  const currentItems = sortedData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };
  
  return (
    <div className={`rounded-xl p-6 border ${
      isDarkMode 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white border-gray-100 shadow-sm'
    }`}>
      <div className="flex items-center justify-between mb-6">
        <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Team Performance</h2>
        <div className="flex items-center space-x-3">
          <button className={`text-sm flex items-center ${
            isDarkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-800'
          }`}>
            
          </button>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className={`text-left border-b ${
              isDarkMode ? 'border-gray-700 text-gray-400' : 'border-gray-200 text-gray-600'
            }`}>
              {['Role', 'Headcount', 'Open Roles', 'Turnover', 'Engagement', 'Hiring Progress'].map((header) => (
                <th 
                  key={header} 
                  className="pb-3 font-medium cursor-pointer hover:opacity-80"
                  onClick={() => requestSort(header.toLowerCase().replace(' ', ''))}
                >
                  <div className="flex items-center">
                    {header}
                    {sortConfig.key === header.toLowerCase().replace(' ', '') && (
                      sortConfig.direction === 'asc' ? 
                        <ChevronUpIcon className="w-4 h-4 ml-1" /> : 
                        <ChevronDownIcon className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentItems.map((team, index) => (
              <tr key={index} className={index < currentItems.length - 1 ? `border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}` : ''}>
                <td className={`py-3 font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{team.team}</td>
                <td className={`py-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{team.headcount}</td>
                <td className={`py-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{team.openRoles}</td>
                <td className={`py-3 ${parseFloat(team.turnover) > 10 ? 'text-red-500' : 'text-green-500'}`}>{team.turnover}</td>
                <td className={`py-3 ${parseFloat(team.engagement) > 80 ? 'text-green-500' : 'text-amber-500'}`}>{team.engagement}</td>
                <td className="py-3">
                  <div className="flex items-center">
                    <div className="w-16 mr-2">
                      <ProgressBar 
                        value={team.hiringProgress} 
                        color={team.hiringProgress > 70 ? 'green' : team.hiringProgress > 40 ? 'blue' : 'amber'} 
                        showTooltip
                      />
                    </div>
                    <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{team.hiringProgress}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Pagination */}
      {pageCount > 1 && (
        <div className={`flex items-center justify-between mt-6 pt-4 border-t ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Showing {Math.min(currentItems.length, itemsPerPage)} of {sortedData.length} results
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded border ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-gray-300 disabled:opacity-50' 
                  : 'bg-white border-gray-300 text-gray-700 disabled:opacity-50'
              }`}
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, pageCount))}
              disabled={currentPage === pageCount}
              className={`px-3 py-1 rounded border ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-gray-300 disabled:opacity-50' 
                  : 'bg-white border-gray-300 text-gray-700 disabled:opacity-50'
              }`}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// RoleDistributionChart component
const RoleDistributionChart = () => {
  const { theme } = useSelector((state) => state.ui);
  const isDarkMode = theme === 'dark';
  const [hoveredSegment, setHoveredSegment] = useState(null);
  const { candidates } = useSelector((state) => state.candidates);
  
  // Calculate role distribution from candidates data
  const roleDistribution = useMemo(() => {
    const roles = {};
    const colors = [
      "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", 
      "#6366f1", "#ef4444", "#14b8a6", "#84cc16", "#f97316"
    ];
    
    candidates.forEach(candidate => {
      const role = candidate.role || 'Other';
      if (!roles[role]) {
        roles[role] = 0;
      }
      roles[role] += 1;
    });
    
    let colorIndex = 0;
    return Object.entries(roles).map(([name, count]) => {
      return {
        name,
        count,
        value: Math.round((count / candidates.length) * 100),
        color: colors[colorIndex++ % colors.length]
      };
    });
  }, [candidates]);
  
  const total = roleDistribution.reduce((sum, item) => sum + item.count, 0);
  let accumulatedAngle = 0;
  
  return (
    <div className={`rounded-xl p-6 border ${
      isDarkMode 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white border-gray-100 shadow-sm'
    }`}>
      <div className="flex items-center justify-between mb-6">
        <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Role Distribution</h2>
        <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Total: {total} candidates
        </div>
      </div>
      
      <div className="flex items-center justify-center">
        <div className="relative w-48 h-48">
          <svg width="100%" height="100%" viewBox="0 0 100 100">
            {roleDistribution.map((item, index) => {
              const angle = (item.count / total) * 360;
              const largeArcFlag = angle > 180 ? 1 : 0;
              const startX = 50 + 40 * Math.cos(accumulatedAngle * Math.PI / 180);
              const startY = 50 + 40 * Math.sin(accumulatedAngle * Math.PI / 180);
              const endX = 50 + 40 * Math.cos((accumulatedAngle + angle) * Math.PI / 180);
              const endY = 50 + 40 * Math.sin((accumulatedAngle + angle) * Math.PI / 180);
              
              const pathData = [
                `M 50 50`,
                `L ${startX} ${startY}`,
                `A 40 40 0 ${largeArcFlag} 1 ${endX} ${endY}`,
                `Z`
              ].join(' ');
              
              const segment = (
                <path
                  key={index}
                  d={pathData}
                  fill={item.color}
                  stroke={isDarkMode ? '#1f2937' : '#fff'}
                  strokeWidth="2"
                  onMouseEnter={() => setHoveredSegment(index)}
                  onMouseLeave={() => setHoveredSegment(null)}
                  style={{ 
                    opacity: hoveredSegment === null || hoveredSegment === index ? 1 : 0.7,
                    cursor: 'pointer',
                    transition: 'opacity 0.2s'
                  }}
                />
              );
              
              accumulatedAngle += angle;
              return segment;
            })}
            
            <circle cx="50" cy="50" r="20" fill={isDarkMode ? '#374151' : '#f3f4f6'} />
            <text x="50" y="50" textAnchor="middle" dy="0.3em" fontSize="10" fill={isDarkMode ? '#d1d5db' : '#4b5563'} fontWeight="bold">
              {total}
            </text>
          </svg>
          
          {hoveredSegment !== null && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`absolute z-10 p-3 rounded-lg shadow-lg border ${
                isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
              }`} 
              style={{ 
                top: '50%', 
                left: '50%', 
                transform: 'translate(-50%, -50%)' 
              }}
            >
              <div className="text-sm whitespace-nowrap">
                <div className="flex items-center mb-2">
                  <div className="w-3 h-3 rounded-sm mr-2" style={{ backgroundColor: roleDistribution[hoveredSegment].color }}></div>
                  <span className="font-medium">{roleDistribution[hoveredSegment].name}</span>
                </div>
                <div className="flex justify-between">
                  <span className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>Count:</span>
                  <span className="font-medium">{roleDistribution[hoveredSegment].count}</span>
                </div>
                <div className="flex justify-between">
                  <span className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>Percentage:</span>
                  <span className="font-medium">{roleDistribution[hoveredSegment].value}%</span>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-3 mt-6">
        {roleDistribution.map((item, index) => (
          <div 
            key={index} 
            className={`flex items-center p-2 rounded-lg cursor-pointer ${
              hoveredSegment === index 
                ? (isDarkMode ? 'bg-gray-700' : 'bg-gray-100') 
                : ''
            }`}
            onMouseEnter={() => setHoveredSegment(index)}
            onMouseLeave={() => setHoveredSegment(null)}
          >
            <div className="w-3 h-3 rounded-sm mr-2" style={{ backgroundColor: item.color }}></div>
            <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{item.name}</span>
            <span className={`text-sm ml-auto ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// MonthlyApplicationTrends component
const MonthlyApplicationTrends = () => {
  const { theme } = useSelector((state) => state.ui);
  const isDarkMode = theme === 'dark';
  const { candidates } = useSelector((state) => state.candidates);
  
  // Calculate monthly application trends from candidates data
  const monthlyApplicationTrends = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    const trends = {};
    
    // Get last 6 months
    const currentMonth = new Date().getMonth();
    const last6Months = [];
    
    for (let i = 5; i >= 0; i--) {
      const monthIndex = (currentMonth - i + 12) % 12;
      last6Months.push(months[monthIndex]);
    }
    
    // Initialize with empty data for the last 6 months
    last6Months.forEach(month => {
      trends[month] = { month, applications: 0, interviews: 0, hires: 0 };
    });
    
    // Count applications by month
    candidates.forEach(candidate => {
      try {
        if (candidate.appliedDate) {
          const date = new Date(candidate.appliedDate);
          // Check if date is valid
          if (isNaN(date.getTime())) return;
          
          if (date.getFullYear() === currentYear) {
            const month = months[date.getMonth()];
            // Only count if month is in our last 6 months
            if (trends[month]) {
              trends[month].applications += 1;
            }
          }
        }
        
        // Count interviews and hires
        if (candidate.status && candidate.status.toLowerCase() === 'interview scheduled') {
          const date = candidate.appliedDate ? new Date(candidate.appliedDate) : new Date();
          if (!isNaN(date.getTime()) && date.getFullYear() === currentYear) {
            const month = months[date.getMonth()];
            if (trends[month]) {
              trends[month].interviews += 1;
            }
          }
        }
        
        if (candidate.status && candidate.status.toLowerCase() === 'hired') {
          const date = candidate.appliedDate ? new Date(candidate.appliedDate) : new Date();
          if (!isNaN(date.getTime()) && date.getFullYear() === currentYear) {
            const month = months[date.getMonth()];
            if (trends[month]) {
              trends[month].hires += 1;
            }
          }
        }
      } catch (error) {
        console.error('Error processing candidate data:', error);
      }
    });
    
    return last6Months.map(month => trends[month]);
  }, [candidates]);
  
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className={`p-3 rounded-lg shadow-lg border ${
          isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
          <p className={`font-medium mb-2 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
            {label}
          </p>
          {payload.map((entry, index) => (
            <p key={`item-${index}`} style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`rounded-xl p-6 border ${
      isDarkMode 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white border-gray-100 shadow-sm'
    }`}>
      <div className="flex justify-between items-center mb-6">
        <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
          Monthly Application Trends
        </h2>
        <select className={`text-sm border rounded-lg px-3 py-1 ${
          isDarkMode
            ? 'bg-gray-800 border-gray-700 text-white'
            : 'bg-white border-gray-300 text-gray-800'
        }`}>
          <option>Last 6 Months</option>
          <option>Last Year</option>
          <option>YTD</option>
        </select>
      </div>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={monthlyApplicationTrends}
            margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="applications" fill="#3b82f6" name="Applications" />
            <Bar dataKey="interviews" fill="#f59e0b" name="Interviews" />
            <Bar dataKey="hires" fill="#10b981" name="Hires" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// CandidateStatusDistribution component
const CandidateStatusDistribution = () => {
  const { theme } = useSelector((state) => state.ui);
  const isDarkMode = theme === 'dark';
  const [hoveredSegment, setHoveredSegment] = useState(null);
  const { candidates } = useSelector((state) => state.candidates);
  
  // Calculate candidate status distribution
  const candidateStatusDistribution = useMemo(() => {
    const statusCounts = {};
    const colors = {
      'hired': '#3b82f6',
      'pending': '#f59e0b',
      'interview scheduled': '#8b5cf6',
      'shortlisted': '#10b981',
      'rejected': '#ef4444',
      'applied': '#ec4899',
      'on hold': '#6366f1',
      'withdrawn': '#6b7280'
    };
    
    candidates.forEach(candidate => {
      const status = candidate.status.toLowerCase() || 'new application';
      if (!statusCounts[status]) {
        statusCounts[status] = 0;
      }
      statusCounts[status] += 1;
    });
    
    return Object.entries(statusCounts).map(([status, count]) => ({
      status,
      count,
      value: Math.round((count / candidates.length) * 100),
      color: colors[status] || '#6b7280'
    }));
  }, [candidates]);
  
  const total = candidateStatusDistribution.reduce((sum, item) => sum + item.count, 0);
  let accumulatedAngle = 0;
  
  return (
    <div className={`rounded-xl p-6 border ${
      isDarkMode 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white border-gray-100 shadow-sm'
    }`}>
      <div className="flex items-center justify-between mb-6">
        <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Candidate Status Distribution</h2>
        <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Total: {total} candidates
        </div>
      </div>
      
      <div className="flex items-center justify-center">
        <div className="relative w-48 h-48">
          <svg width="100%" height="100%" viewBox="0 0 100 100">
            {candidateStatusDistribution.map((item, index) => {
              const angle = (item.count / total) * 360;
              const largeArcFlag = angle > 180 ? 1 : 0;
              const startX = 50 + 40 * Math.cos(accumulatedAngle * Math.PI / 180);
              const startY = 50 + 40 * Math.sin(accumulatedAngle * Math.PI / 180);
              const endX = 50 + 40 * Math.cos((accumulatedAngle + angle) * Math.PI / 180);
              const endY = 50 + 40 * Math.sin((accumulatedAngle + angle) * Math.PI / 180);
              
              const pathData = [
                `M 50 50`,
                `L ${startX} ${startY}`,
                `A 40 40 0 ${largeArcFlag} 1 ${endX} ${endY}`,
                `Z`
              ].join(' ');
              
              const segment = (
                <motion.path
                  key={index}
                  d={pathData}
                  fill={item.color}
                  stroke={isDarkMode ? '#1f2937' : '#fff'}
                  strokeWidth="2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.1 }}
                  onMouseEnter={() => setHoveredSegment(index)}
                  onMouseLeave={() => setHoveredSegment(null)}
                  style={{ 
                    opacity: hoveredSegment === null || hoveredSegment === index ? 1 : 0.7,
                    cursor: 'pointer',
                    transition: 'opacity 0.2s'
                  }}
                />
              );
              
              accumulatedAngle += angle;
              return segment;
            })}
            
            <circle cx="50" cy="50" r="20" fill={isDarkMode ? '#374151' : '#f3f4f6'} />
            <text x="50" y="50" textAnchor="middle" dy="0.3em" fontSize="10" fill={isDarkMode ? '#d1d5db' : '#4b5563'} fontWeight="bold">
              {total}
            </text>
          </svg>
          
          {hoveredSegment !== null && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`absolute z-10 p-3 rounded-lg shadow-lg border ${
                isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
              }`} 
              style={{ 
                top: '50%', 
                left: '50%', 
                transform: 'translate(-50%, -50%)' 
              }}
            >
              <div className="text-sm whitespace-nowrap">
                <div className="flex items-center mb-2">
                  <div className="w-3 h-3 rounded-sm mr-2" style={{ backgroundColor: candidateStatusDistribution[hoveredSegment].color }}></div>
                  <span className="font-medium capitalize">{candidateStatusDistribution[hoveredSegment].status}</span>
                </div>
                <div className="flex justify-between">
                  <span className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>Count:</span>
                  <span className="font-medium">{candidateStatusDistribution[hoveredSegment].count}</span>
                </div>
                <div className="flex justify-between">
                  <span className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>Percentage:</span>
                  <span className="font-medium">{candidateStatusDistribution[hoveredSegment].value}%</span>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-3 mt-6">
        {candidateStatusDistribution.map((item, index) => (
          <div 
            key={index} 
            className={`flex items-center p-2 rounded-lg cursor-pointer ${
              hoveredSegment === index 
                ? (isDarkMode ? 'bg-gray-700' : 'bg-gray-100') 
                : ''
            }`}
            onMouseEnter={() => setHoveredSegment(index)}
            onMouseLeave={() => setHoveredSegment(null)}
          >
            <div className="w-3 h-3 rounded-sm mr-2" style={{ backgroundColor: item.color }}></div>
            <span className={`text-sm capitalize ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{item.status}</span>
            <span className={`text-sm ml-auto ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// UpcomingInterviews component
const UpcomingInterviews = () => {
  const { theme } = useSelector((state) => state.ui);
  const isDarkMode = theme === 'dark';
  const { interviews } = useSelector((state) => state.candidates);
  const [expandedInterview, setExpandedInterview] = useState(null);
  
  const getStatusIcon = (status) => {
    switch(status) {
      case 'Scheduled':
        return <CheckCircleIcon className="w-4 h-4 text-green-500" />;
      case 'Pending':
        return <ClockIcon className="w-4 h-4 text-amber-500" />;
      case 'Cancelled':
        return <XCircleIcon className="w-4 h-4 text-red-500" />;
      default:
        return <AlertCircleIcon className="w-4 h-4 text-gray-500" />;
    }
  };
  
  // Filter upcoming interviews (next 7 days)
  const upcomingInterviews = useMemo(() => {
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    
    return interviews
      .filter(interview => {
        const interviewDate = new Date(interview.scheduledDate);
        return interviewDate >= today && interviewDate <= nextWeek;
      })
      .slice(0, 4); // Limit to 4 interviews
  }, [interviews]);
  
  return (
    <div className={`rounded-xl p-6 border ${
      isDarkMode 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white border-gray-100 shadow-sm'
    }`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Upcoming Interviews</h2>
        <button className={`text-sm flex items-center ${
          isDarkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-800'
        }`}>
          View all
          <ArrowUpRightIcon className="w-4 h-4 ml-1" />
        </button>
      </div>
      
      <div className="space-y-4">
        {upcomingInterviews.map(interview => (
          <motion.div 
            key={interview._id} 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-lg border ${
              isDarkMode
                ? 'border-gray-700 hover:border-blue-700 bg-gray-800'
                : 'border-gray-200 hover:border-blue-300 bg-white'
            } transition-all duration-300 overflow-hidden`}
          >
            <div 
              className="flex items-start p-4 cursor-pointer"
              onClick={() => setExpandedInterview(expandedInterview === interview._id ? null : interview._id)}
            >
              <div className={`p-2 rounded-lg mr-3 ${
                isDarkMode ? 'bg-blue-900' : 'bg-blue-100'
              }`}>
                <CalendarIcon className="w-5 h-5 text-blue-500" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{interview.candidateName}</h4>
                  <div className="flex items-center">
                    {getStatusIcon(interview.status)}
                    <span className={`text-xs ml-1 ${
                      interview.status === 'Scheduled' ? 'text-green-500' :
                      interview.status === 'Pending' ? 'text-amber-500' :
                      'text-red-500'
                    }`}>
                      {interview.status}
                    </span>
                  </div>
                </div>
                <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {interview.position}
                </p>
                <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                  {new Date(interview.scheduledDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(interview.scheduledDate).toLocaleDateString()}
                </p>
                <div className="flex items-center mt-2">
                  <span className={`text-xs mr-2 ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>Interviewers:</span>
                  <div className="flex flex-wrap gap-1">
                    {interview.interviewers && interview.interviewers.slice(0, 2).map((interviewer, idx) => (
                      <Badge key={idx} variant="default" size="sm" className="truncate max-w-[80px]">
                        {interviewer.name}
                      </Badge>
                    ))}
                    {interview.interviewers && interview.interviewers.length > 2 && (
                      <Badge variant="default" size="sm">
                        +{interview.interviewers.length - 2}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              {expandedInterview === interview._id ? (
                <ChevronUpIcon className="w-4 h-4 ml-2 flex-shrink-0" />
              ) : (
                <ChevronDownIcon className="w-4 h-4 ml-2 flex-shrink-0" />
              )}
            </div>
            
            <AnimatePresence>
              {expandedInterview === interview._id && (
                <motion.div
                  key="hr-expanded-interview-details"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`px-4 pb-4 border-t ${
                    isDarkMode ? 'border-gray-700' : 'border-gray-200'
                  }`}
                >
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Interview Type</p>
                      <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{interview.interviewType || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Stage</p>
                      <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{interview.stageName || 'Not specified'}</p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Additional Notes</p>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {interview.notes || 'No additional notes'}
                    </p>
                  </div>
                  <div className="mt-4 flex space-x-2">
                    <button className={`flex items-center text-xs px-3 py-1 rounded ${
                      isDarkMode 
                        ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                        : 'bg-blue-500 hover:bg-blue-600 text-white'
                    }`}>
                      <EnvelopeIcon className="w-3 h-3 mr-1" />
                      Send Reminder
                    </button>
                    <button className={`flex items-center text-xs px-3 py-1 rounded border ${
                      isDarkMode 
                        ? 'border-gray-600 hover:bg-gray-700 text-gray-300' 
                        : 'border-gray-300 hover:bg-gray-100 text-gray-700'
                    }`}>
                      <PhoneIcon className="w-3 h-3 mr-1" />
                      Reschedule
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// CandidateActivityFeed component
const CandidateActivityFeed = () => {
  const { theme } = useSelector((state) => state.ui);
  const isDarkMode = theme === 'dark';
  const { candidates, interviews } = useSelector((state) => state.candidates);
  const [showAll, setShowAll] = useState(false);
  
  const getActivityIcon = (type) => {
    switch(type) {
      case 'interview':
        return <UserGroupIcon className="w-4 h-4 text-blue-500" />;
      case 'status_change':
        return <ArrowPathIcon className="w-4 h-4 text-green-500" />;
      case 'application':
        return <DocumentTextIcon className="w-4 h-4 text-purple-500" />;
      case 'note':
        return <DocumentTextIcon className="w-4 h-4 text-amber-500" />;
      default:
        return <BellIcon className="w-4 h-4 text-gray-500" />;
    }
  };
  
  // Generate activity feed from candidate and interview data
  const candidateActivity = useMemo(() => {
    const activities = [];
    
    // Add candidate status changes
    candidates.forEach(candidate => {
      activities.push({
        id: candidate._id,
        type: 'status_change',
        title: 'Status updated',
        description: `${candidate.name}'s status changed to ${candidate.status}`,
        timestamp: candidate.updatedAt || candidate.createdAt,
        candidate: candidate.name,
        role: candidate.role || 'General'
      });
    });
    
    // Add interview activities
    interviews.forEach(interview => {
      activities.push({
        id: interview._id,
        type: 'interview',
        title: 'Interview scheduled',
        description: `Interview scheduled for ${interview.candidateName} for ${interview.position}`,
        timestamp: interview.scheduledDate,
        candidate: interview.candidateName,
        role: interview.position
      });
    });
    
    // Sort by timestamp (newest first)
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    return showAll ? activities : activities.slice(0, 5);
  }, [candidates, interviews, showAll]);
  
  const formatTime = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInHours = Math.floor((now - time) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)} days ago`;
    return time.toLocaleDateString();
  };
  
  return (
    <div className={`rounded-xl p-6 border ${
      isDarkMode 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white border-gray-100 shadow-sm'
    }`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Recent Activity</h2>
        <button 
          onClick={() => setShowAll(!showAll)}
          className={`text-sm flex items-center ${
            isDarkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-800'
          }`}
        >
          {showAll ? 'Show less' : 'View all'}
          {showAll ? <ChevronUpIcon className="w-4 h-4 ml-1" /> : <ChevronDownIcon className="w-4 h-4 ml-1" />}
        </button>
      </div>
      
      <div className="space-y-4">
        {candidateActivity.map((activity, index) => (
          <motion.div 
            key={`${activity.id}-${index}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-start"
          >
            <div className={`p-2 rounded-full mr-3 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
              {getActivityIcon(activity.type)}
            </div>
            <div className="flex-1">
              <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                <span className="font-medium">{activity.candidate}</span> ({activity.role})
              </p>
              <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mt-1`}>
                {activity.description}
              </p>
              <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'} mt-1`}>
                {formatTime(activity.timestamp)}
              </p>
            </div>
          </motion.div>
        ))}
        
        {candidateActivity.length === 0 && (
          <div className={`text-center py-6 ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
            <BellIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No recent activity</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Quick Actions component
const QuickActions = () => {
  const { theme } = useSelector((state) => state.ui);
  const isDarkMode = theme === 'dark';
  const navigate = useNavigate();
  
  const actions = [
    { 
      icon: UserIcon, 
      label: 'Candidates', 
      color: 'blue',
      onClick: () => navigate('/candidates')
    },
    { 
      icon: ChartBarIcon, 
      label: 'Analytics', 
      color: 'green',
      onClick: () => navigate('/hranalytics')
    },
    { 
      icon: UserGroupIcon, 
      label: 'Shortlisted', 
      color: 'purple',
      onClick: () => navigate('/shortlist')
    },
    { 
      icon: CogIcon, 
      label: 'Setting', 
      color: 'amber',
      onClick: () => navigate('/settings')
    },
  ];
  
  return (
    <div className={`rounded-xl p-6 border ${
      isDarkMode 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white border-gray-100 shadow-sm'
    }`}>
      <h2 className={`text-xl font-semibold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Quick Actions</h2>
      
      <div className="grid grid-cols-2 gap-4">
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <QuickActionButton
              key={index}
              icon={Icon}
              text={action.label}
              color={action.color}
              onClick={action.onClick}
            />
          );
        })}
      </div>
    </div>
  );
};

// Top Candidates component
const TopCandidates = () => {
  const { theme } = useSelector((state) => state.ui);
  const isDarkMode = theme === 'dark';
  const { candidates } = useSelector((state) => state.candidates);
  
  // Get top candidates based on screening score or random for demo
  const topCandidates = useMemo(() => {
    return candidates
      .filter(candidate => candidate.status.toLowerCase() === 'shortlisted' || candidate.status.toLowerCase() === 'interview scheduled')
      .slice(0, 3)
      .map(candidate => ({
        ...candidate,
        score: candidate.screeningScore || Math.floor(Math.random() * 20) + 80 // Mock score if not available
      }));
  }, [candidates]);
  
  return (
    <div className={`rounded-xl p-6 border ${
      isDarkMode 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white border-gray-100 shadow-sm'
    }`}>
      <div className="flex items-center justify-between mb-6">
        <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Top Candidates</h2>
        <button className={`text-sm ${isDarkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-800'}`}>
          View all
        </button>
      </div>
      
      <div className="space-y-4">
        {topCandidates.map((candidate, index) => (
          <div key={candidate._id} className={`flex items-center p-3 rounded-lg border ${
            isDarkMode
              ? 'border-gray-700 hover:border-blue-700 bg-gray-800'
              : 'border-gray-200 hover:border-blue-300 bg-white'
          } transition-colors`}>
            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
              isDarkMode ? 'bg-gray-700' : 'bg-gray-100'
            }`}>
              <span className={`font-medium ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                {candidate.name.charAt(0)}
              </span>
            </div>
            <div className="ml-3 flex-1 min-w-0">
              <h4 className={`text-sm font-medium truncate ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                {candidate.name}
              </h4>
              <p className={`text-xs truncate ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {candidate.role}
              </p>
            </div>
            <div className="ml-2">
              <Badge variant="success" size="sm">
                {candidate.score}%
              </Badge>
            </div>
            <button className={`ml-2 p-1 rounded ${
              isDarkMode 
                ? 'hover:bg-gray-700 text-gray-400' 
                : 'hover:bg-gray-100 text-gray-500'
            }`}>
              <EyeIcon className="w-4 h-4" />
            </button>
          </div>
        ))}
        
        {topCandidates.length === 0 && (
          <div className={`text-center py-6 ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
            <UserGroupIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No top candidates</p>
          </div>
        )}
      </div>
    </div>
  );
};

// ====================================================================================
// HRDashboard Component
// ====================================================================================
export const HRDashboard = () => {
  const { theme } = useSelector((state) => state.ui);
  const { candidates, interviews } = useSelector((state) => state.candidates);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isDarkMode = theme === 'dark';
  
  useEffect(() => {
    dispatch(fetchCandidates());
    dispatch(fetchInterviews());
  }, [dispatch]);
  
  // Calculate HR stats from candidates data
  const hrStats = useMemo(() => {
    const totalCandidates = candidates.length;
    const hiredCandidates = candidates.filter(c => c.status.toLowerCase() === 'hired').length;
    const openPositions = candidates.filter(c => 
      ['applied', 'pending', 'shortlisted', 'interview scheduled'].includes(c.status.toLowerCase())
    ).length;
    
    // Calculate interview rate (simplified)
    const interviewRate = totalCandidates > 0 
      ? Math.round((candidates.filter(c => c.status.toLowerCase() === 'interview scheduled').length / totalCandidates) * 100)
      : 0;
    
    return [
      { 
        title: 'Total Candidates', 
        value: totalCandidates.toLocaleString(), 
        trend: '+5% this quarter', 
        icon: UsersIcon, 
        color: 'blue', 
        change: 'up',
        onClick: () => navigate('/candidates')
      },
      { 
        title: 'Open Positions', 
        value: openPositions.toString(), 
        trend: '+12% this month', 
        icon: BriefcaseIcon, 
        color: 'purple', 
        change: 'up',
        onClick: () => navigate('/jobs')
      },
      { 
        title: 'Hired Candidates', 
        value: hiredCandidates.toString(), 
        trend: '-2% this quarter', 
        icon: TrophyIcon, 
        color: 'green', 
        change: 'down',
        onClick: () => navigate('/candidates?status=hired')
      },
      { 
        title: 'Interview Rate', 
        value: `${interviewRate}%`, 
        trend: '+3% this quarter', 
        icon: ChartBarIcon, 
        color: 'amber', 
        change: 'up',
        onClick: () => navigate('/interviews')
      }
    ];
  }, [candidates, navigate]);
  
  // Prepare chart data
  const chartData = useMemo(() => {
    return {
      shortlisted: candidates.filter(c => c.status.toLowerCase() === 'shortlisted').length,
      pending: candidates.filter(c => c.status.toLowerCase() === 'pending').length,
      rejected: candidates.filter(c => c.status.toLowerCase() === 'rejected').length,
      hired: candidates.filter(c => c.status.toLowerCase() === 'hired').length,
    };
  }, [candidates]);
  
  // Generate monthly data for charts
  const monthlyData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map(month => ({
      month,
      applications: Math.floor(Math.random() * 20) + 10,
      shortlisted: Math.floor(Math.random() * 10) + 5,
      rejected: Math.floor(Math.random() * 15) + 3,
    }));
  }, []);
  
  return (
   <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gradient-to-br from-[#0B0E11] to-[#111418] text-white' 
        : 'bg-gradient-to-br from-slate-50 to-blue-50 text-gray-900'
    } p-6`}>
      <div className="space-y-6 max-w-[1500px] mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div>
            <h1 className="font-bold text-3xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              HR Management Hub
            </h1>
            <p className={isDarkMode ? 'text-gray-400 mt-1' : 'text-gray-500 mt-1'}>
              Comprehensive human resources management dashboard
            </p>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <AnimatePresence>
            {hrStats.map((stat, index) => (
              <StatsCard
                key={stat.title}
                title={stat.title}
                value={stat.value}
                icon={stat.icon}
                color={stat.color}
                change={stat.trend}
                changeType={stat.change}
                darkMode={isDarkMode}
                onClick={stat.onClick}
              />
            ))}
          </AnimatePresence>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2 space-y-6"
          >
            {/* Charts Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <RoleDistributionChart />
              <CandidateStatusDistribution />
            </div>
            
            {/* Team Performance */}
            <TeamPerformanceTable />
            
            {/* Monthly Trends */}
            <MonthlyApplicationTrends />
          </motion.div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            {/* Quick Actions */}
            <QuickActions />
            
    
            
            {/* Top Candidates */}
            <TopCandidates />
            
            {/* Candidate Activity Feed */}
            <CandidateActivityFeed />
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default HRDashboard;