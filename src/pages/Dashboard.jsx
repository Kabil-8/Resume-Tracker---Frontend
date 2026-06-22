import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  UsersIcon,
  ClipboardDocumentListIcon,
  ClockIcon,
  TrophyIcon,
  BriefcaseIcon,
  CurrencyDollarIcon,
  StarIcon,
  UserGroupIcon,
  CogIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  FunnelIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  ArrowsPointingOutIcon,
  PlusIcon,
  ViewColumnsIcon,
  Squares2X2Icon,
  ListBulletIcon,
} from '@heroicons/react/24/outline';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, 
  PieChart, Pie, Cell, Tooltip, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  AreaChart, Area, ComposedChart, Line
} from 'recharts';
import { fetchCandidates } from '../store/slices/candidateSlice';

// Custom Tooltip Components
const CustomTooltip = ({ active, payload, label, darkMode }) => {
  if (active && payload && payload.length) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3, type: "spring", stiffness: 500, damping: 30 }}
        className={`p-4 rounded-xl shadow-2xl border-2 ${
          darkMode
            ? 'bg-gray-900 border-indigo-700 text-white'
            : 'bg-white border-blue-200 text-gray-900'
        } backdrop-blur-md`}
      >
        <p className="font-bold text-sm mb-2 border-b pb-1">{label}</p>
        {payload.map((entry, index) => (
          <motion.p 
            key={`item-${index}`} 
            className="text-sm flex items-center gap-2 py-1"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }}></span>
            <span className={darkMode ? "text-gray-300" : "text-gray-600"}>{entry.name}:</span>
            <span className="font-semibold" style={{ color: entry.color }}>
              {entry.value}
            </span>
          </motion.p>
        ))}
      </motion.div>
    );
  }
  return null;
};

const CustomRadarTooltip = ({ active, payload, darkMode }) => {
  if (active && payload && payload.length) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, type: "spring" }}
        className={`p-4 rounded-xl shadow-2xl border-2 ${
          darkMode 
            ? 'bg-gray-900 border-indigo-700 text-white' 
            : 'bg-white border-blue-200 text-gray-900'
        } backdrop-blur-md`}
      >
        <p className="font-bold text-sm mb-2 border-b pb-1">{payload[0].payload.subject}</p>
        {payload.map((entry, index) => (
          <p key={`item-${index}`} className="text-sm">
            <span className="font-semibold" style={{ color: entry.color }}>Score:</span> {entry.value} / 5
          </p>
        ))}
      </motion.div>
    );
  }
  return null;
};

// StatsCard Component
const StatsCard = ({ title, value, icon: Icon, color, change, changeType, darkMode, onClick }) => {
  const getChangeColor = (type) => {
    switch (type) {
      case "positive":
        return "text-green-500";
      case "negative":
        return "text-red-500";
      default:
        return "text-gray-500";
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
    blue: darkMode 
      ? 'bg-gradient-to-br from-blue-900/40 to-blue-800/60 text-blue-300' 
      : 'bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700',
    green: darkMode 
      ? 'bg-gradient-to-br from-green-900/40 to-green-800/60 text-green-300' 
      : 'bg-gradient-to-br from-green-100 to-green-200 text-green-700',
    amber: darkMode 
      ? 'bg-gradient-to-br from-amber-900/40 to-amber-800/60 text-amber-300' 
      : 'bg-gradient-to-br from-amber-100 to-amber-200 text-amber-700',
    purple: darkMode 
      ? 'bg-gradient-to-br from-purple-900/40 to-purple-800/60 text-purple-300' 
      : 'bg-gradient-to-br from-purple-100 to-purple-200 text-purple-700',
    indigo: darkMode 
      ? 'bg-gradient-to-br from-indigo-900/40 to-indigo-800/60 text-indigo-300' 
      : 'bg-gradient-to-br from-indigo-100 to-indigo-200 text-indigo-700',
    pink: darkMode 
      ? 'bg-gradient-to-br from-pink-900/40 to-pink-800/60 text-pink-300' 
      : 'bg-gradient-to-br from-pink-100 to-pink-200 text-pink-700',
  };

  const borderClasses = {
    blue: darkMode ? 'hover:border-blue-500' : 'hover:border-blue-400',
    green: darkMode ? 'hover:border-green-500' : 'hover:border-green-400',
    amber: darkMode ? 'hover:border-amber-500' : 'hover:border-amber-400',
    purple: darkMode ? 'hover:border-purple-500' : 'hover:border-purple-400',
    indigo: darkMode ? 'hover:border-indigo-500' : 'hover:border-indigo-400',
    pink: darkMode ? 'hover:border-pink-500' : 'hover:border-pink-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ 
        scale: 1.03, 
        y: -5, 
        transition: { duration: 0.3, type: "spring", stiffness: 400, damping: 17 }
      }}
      transition={{ duration: 0.4, type: "spring", stiffness: 100, damping: 15 }}
      className={`p-6 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
        darkMode
          ? 'bg-gray-800/70 border-gray-700 backdrop-blur-sm'
          : 'bg-white/80 border-gray-200 backdrop-blur-sm'
      } shadow-lg hover:shadow-xl ${borderClasses[color]}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between gap-4 relative z-10">
        <div className="flex-1">
          <p className={`text-xs font-medium ${darkMode ? 'text-gray-300' : 'text-gray-600'} mb-1`}>{title}</p>
          <h3 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-1`}>
            {value}
          </h3>
          {change && (
            <motion.p
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className={`text-xs flex items-center gap-1 font-semibold ${getChangeColor(changeType || "neutral")}`}
            >
              <span>{getTrendSymbol(changeType)}</span> {change}
            </motion.p>
          )}
        </div>

        <motion.div
          whileHover={{ scale: 1.15, rotate: 5 }}
          transition={{ type: "spring", stiffness: 500, damping: 15 }}
          className={`p-3 rounded-xl ${colorClasses[color]} shadow-md`}
        >
          <Icon className="w-6 h-6" />
        </motion.div>
      </div>
    </motion.div>
  );
};

const ActivityChart = ({ type, darkMode, data, monthlyData }) => {
  const allMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthsToShow = 6;

  const [startIndex, setStartIndex] = useState(() => {
    const currentMonthIndex = new Date().getMonth();
    return Math.max(0, currentMonthIndex - monthsToShow + 1);
  });

  const barData = useMemo(() => {
    const initialData = allMonths.map(month => ({
      name: month,
      applications: 0,
      shortlisted: 0,
      rejected: 0,
      hired: 0,
    }));

    if (monthlyData && monthlyData.length > 0) {
      monthlyData.forEach(month => {
        const monthIndex = allMonths.indexOf(month.month);
        if (monthIndex !== -1) {
          initialData[monthIndex].applications = month.applications;
          initialData[monthIndex].shortlisted = month.shortlisted;
          initialData[monthIndex].rejected = month.rejected;
          initialData[monthIndex].hired = month.hired;
        }
      });
    }

    return initialData.slice(startIndex, startIndex + monthsToShow);
  }, [monthlyData, startIndex]);

  const pieData = useMemo(() => {
    if (!data) return [];
    return [
      { name: 'Shortlisted', value: data.shortlisted, color: '#10B981' },
      { name: 'Pending', value: data.pending, color: '#F59E0B' },
      { name: 'Rejected', value: data.rejected, color: '#EF4444' },
      { name: 'Hired', value: data.hired, color: '#8B5CF6' },
    ];
  }, [data]);

  const chartTheme = {
    grid: { stroke: darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)" },
    axis: { stroke: darkMode ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)" },
    text: { fill: darkMode ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.7)" }
  };

  const handleNext = () => {
    setStartIndex(prevIndex => Math.min(prevIndex + 1, allMonths.length - monthsToShow));
  };

  const handlePrev = () => {
    setStartIndex(prevIndex => Math.max(prevIndex - 1, 0));
  };

  if (type === 'pie') {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <defs>
            {pieData.map((entry, index) => (
              <linearGradient key={`gradient-${index}`} id={`colorGradient${index}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={entry.color} stopOpacity={0.8}/>
                <stop offset="100%" stopColor={entry.color} stopOpacity={0.3}/>
              </linearGradient>
            ))}
          </defs>
          <Pie
            data={pieData}
            cx="50%"
            cy="50%"
            outerRadius={90}
            innerRadius={60}
            dataKey="value"
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            labelLine={false}
            isAnimationActive={true}
            animationBegin={200}
            animationDuration={1500}
            animationEasing="ease-out"
          >
            {pieData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={`url(#colorGradient${index})`} stroke={entry.color} strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip darkMode={darkMode} />} />
          <Legend
            iconType="circle"
            iconSize={10}
            formatter={(value) => <span className={darkMode ? "text-gray-300" : "text-gray-700"}>{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  return (
    <div className="flex items-center">
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={handlePrev}
        disabled={startIndex === 0}
        className={`p-2 rounded-full transition-colors ${
          startIndex === 0
            ? 'cursor-not-allowed text-gray-400'
            : darkMode
            ? 'hover:bg-gray-700 text-white'
            : 'hover:bg-gray-200 text-gray-800'
        }`}
      >
        <ChevronLeftIcon className="w-6 h-6" />
      </motion.button>

      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={barData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorApplications" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366F1" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#6366F1" stopOpacity={0.2}/>
            </linearGradient>
            <linearGradient id="colorShortlisted" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#10B981" stopOpacity={0.2}/>
            </linearGradient>
            <linearGradient id="colorRejected" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#EF4444" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#EF4444" stopOpacity={0.2}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid.stroke} vertical={false} />
          <XAxis dataKey="name" stroke={chartTheme.axis.stroke} tick={{ fill: chartTheme.text.fill }} />
          <YAxis stroke={chartTheme.axis.stroke} tick={{ fill: chartTheme.text.fill }} />
          <Tooltip content={<CustomTooltip darkMode={darkMode} />} />
          <Legend
            iconType="circle"
            iconSize={10}
            formatter={(value) => <span className={darkMode ? "text-gray-300" : "text-gray-700"}>{value}</span>}
          />
          <Bar dataKey="applications" fill="url(#colorApplications)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="shortlisted" fill="url(#colorShortlisted)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="rejected" fill="url(#colorRejected)" radius={[4, 4, 0, 0]} />
          <Line type="monotone" dataKey="hired" stroke="#8B5CF6" strokeWidth={3} dot={{ r: 5, fill: '#8B5CF6' }} activeDot={{ r: 7, fill: '#8B5CF6' }} />
        </ComposedChart>
      </ResponsiveContainer>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleNext}
        disabled={startIndex >= allMonths.length - monthsToShow}
        className={`p-2 rounded-full transition-colors ${
          startIndex >= allMonths.length - monthsToShow
            ? 'cursor-not-allowed text-gray-400'
            : darkMode
            ? 'hover:bg-gray-700 text-white'
            : 'hover:bg-gray-200 text-gray-800'
        }`}
      >
        <ChevronRightIcon className="w-6 h-6" />
      </motion.button>
    </div>
  );
};

const ExperienceDistributionChart = ({ darkMode, candidates }) => {
  const experienceData = useMemo(() => {
    const ranges = [
      { range: '0-2 yrs', count: 0 },
      { range: '3-5 yrs', count: 0 },
      { range: '6-8 yrs', count: 0 },
      { range: '9-12 yrs', count: 0 },
      { range: '13+ yrs', count: 0 },
    ];
    
    candidates.forEach(candidate => {
      const exp = candidate.experience || 0;
      if (exp <= 2) ranges[0].count++;
      else if (exp <= 5) ranges[1].count++;
      else if (exp <= 8) ranges[2].count++;
      else if (exp <= 12) ranges[3].count++;
      else ranges[4].count++;
    });
    
    return ranges;
  }, [candidates]);

  const chartTheme = {
    grid: { stroke: darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)" },
    axis: { stroke: darkMode ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)" },
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={experienceData} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
        <defs>
          <linearGradient id="colorExperience" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.2}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid.stroke} vertical={false} />
        <XAxis dataKey="range" stroke={chartTheme.axis.stroke} tick={{ fill: darkMode ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.7)" }} />
        <YAxis stroke={chartTheme.axis.stroke} tick={{ fill: darkMode ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.7)" }} />
        <Tooltip content={<CustomTooltip darkMode={darkMode} />} />
        <Bar dataKey="count" fill="url(#colorExperience)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};

const SkillsRadarChart = ({ darkMode, candidates }) => {
  const skillsData = useMemo(() => {
    const skillCounts = {};
    
    candidates.forEach(candidate => {
      if (candidate.keySkills && Array.isArray(candidate.keySkills)) {
        candidate.keySkills.forEach(skill => {
          skillCounts[skill] = (skillCounts[skill] || 0) + 1;
        });
      }
    });
    
    const topSkills = Object.entries(skillCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([skill, count]) => ({
        subject: skill,
        A: Math.min(5, Math.max(1, Math.round((count / candidates.length) * 5))),
        fullMark: 5,
      }));
    
    return topSkills.length > 0 ? topSkills : [{ subject: 'No Data', A: 0, fullMark: 5 }];
  }, [candidates]);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart data={skillsData} margin={{ top: 20, right: 20, left: 20, bottom: 20 }}>
        <defs>
          <linearGradient id="colorRadar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#8884d8" stopOpacity={0.2}/>
          </linearGradient>
        </defs>
        <PolarGrid stroke={darkMode ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.2)"} />
        <PolarAngleAxis 
          dataKey="subject" 
          tick={{ fill: darkMode ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.7)", fontSize: 11 }} 
        />
        <PolarRadiusAxis 
          angle={30} 
          domain={[0, 5]} 
          tick={{ fill: darkMode ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.7)", fontSize: 10 }}
          tickFormatter={(tick) => (tick % 1 === 0 ? tick : '')}
        />
        <Radar
          name="Skill Frequency"
          dataKey="A"
          stroke="#8884d8"
          fill="url(#colorRadar)"
          fillOpacity={0.6}
        />
        <Tooltip content={<CustomRadarTooltip darkMode={darkMode} />} />
      </RadarChart>
    </ResponsiveContainer>
  );
};

const SourceDistributionChart = ({ darkMode, candidates }) => {
  const sourceData = useMemo(() => {
    const sources = {
      "LinkedIn": 0,
      "Indeed": 0,
      "Company Website": 0,
      "Referral": 0,
      "Job Fair": 0,
      "Other": 0
    };
    
    candidates.forEach(candidate => {
      const source = candidate.source || "Other";
      if (sources.hasOwnProperty(source)) {
        sources[source]++;
      } else {
        sources["Other"]++;
      }
    });
    
    return Object.entries(sources).map(([name, value]) => ({ name, value }));
  }, [candidates]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#FF6B6B'];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <defs>
          {COLORS.map((color, index) => (
            <linearGradient key={`gradient-${index}`} id={`pieGradient${index}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.8}/>
              <stop offset="100%" stopColor={color} stopOpacity={0.3}/>
            </linearGradient>
          ))}
        </defs>
        <Pie
          data={sourceData}
          cx="50%"
          cy="50%"
          outerRadius={100}
          innerRadius={70}
          dataKey="value"
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          labelLine={false}
          isAnimationActive={true}
          animationBegin={200}
          animationDuration={1500}
          animationEasing="ease-out"
          >
          {sourceData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={`url(#pieGradient${index})`} stroke={COLORS[index % COLORS.length]} strokeWidth={2} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip darkMode={darkMode} />} />
        <Legend 
          iconType="circle" 
          iconSize={10} 
          formatter={(value) => <span className={darkMode ? "text-gray-300" : "text-gray-700"}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

const HiringTimelineChart = ({ darkMode, candidates }) => {
  const timelineData = useMemo(() => {
    const hiredCandidates = candidates.filter(c => 
      c.status === 'Hired' || c.status === 'hired'
    );
    
    const timeToHireData = hiredCandidates.map(candidate => {
      const appliedDate = new Date(candidate.appliedDate);
      const hiredDate = candidate.hiredDate ? new Date(candidate.hiredDate) : new Date();
      const timeDiff = Math.abs(hiredDate - appliedDate);
      const days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
      return {
        name: candidate.name,
        days: days || Math.floor(Math.random() * 30) + 10,
      };
    }).sort((a, b) => a.days - b.days);
    
    return timeToHireData.slice(0, 8);
  }, [candidates]);

  const chartTheme = {
    grid: { stroke: darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)" },
    axis: { stroke: darkMode ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)" },
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={timelineData} layout="vertical" margin={{ left: 80, right: 20, top: 20, bottom: 5 }}>
        <defs>
          <linearGradient id="colorTimeline" x1="0" y1="0" x2="1" y2="0">
            <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#10B981" stopOpacity={0.2}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid.stroke} horizontal={false} />
        <XAxis type="number" stroke={chartTheme.axis.stroke} tick={{ fill: darkMode ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.7)" }} />
        <YAxis
          dataKey="name"
          type="category"
          stroke={chartTheme.axis.stroke}
          tick={{ fill: darkMode ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.7)", fontSize: 12 }}
          width={80}
        />
        <Tooltip content={<CustomTooltip darkMode={darkMode} />} />
        <Bar dataKey="days" fill="url(#colorTimeline)" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};

const QuickActionButton = ({ icon: Icon, text, color, onClick }) => {
  const { theme } = useSelector((state) => state.ui);
  const isDarkMode = theme === 'dark';

  const baseClasses = `p-4 rounded-xl flex flex-col items-center justify-center transition-all duration-300 transform-gpu cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 relative overflow-hidden group`;
  const darkModeClasses = `bg-gray-800/60 text-white hover:bg-gray-700/80 border border-gray-700/60 focus:ring-blue-500`;
  const lightModeClasses = `bg-white text-gray-900 hover:bg-gray-100 border border-gray-200 focus:ring-blue-400`;

  const colorClasses = {
    blue: isDarkMode ? 'text-blue-400 group-hover:text-blue-300' : 'text-blue-600 group-hover:text-blue-700',
    green: isDarkMode ? 'text-green-400 group-hover:text-green-300' : 'text-green-600 group-hover:text-green-700',
    amber: isDarkMode ? 'text-amber-400 group-hover:text-amber-300' : 'text-amber-600 group-hover:text-amber-700',
    purple: isDarkMode ? 'text-purple-400 group-hover:text-purple-300' : 'text-purple-600 group-hover:text-purple-700',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05, y: -3 }}
      whileTap={{ scale: 0.97 }}
      className={`${baseClasses} ${isDarkMode ? darkModeClasses : lightModeClasses}`}
      onClick={onClick}
      aria-label={text}
    >
      <motion.div
        whileHover={{ rotate: 5, scale: 1.1 }}
        transition={{ type: "spring", stiffness: 500, damping: 15 }}
      >
        <Icon className={`w-6 h-6 mb-2 ${colorClasses[color]}`} />
      </motion.div>
      <span className={`text-xs font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-800'} z-10`}>
        {text}
      </span>
    </motion.button>
  );
};

const CandidateCard = ({ candidate, index, darkMode, onClick }) => {
  const statusColors = {
    'pending': darkMode ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-100 text-amber-700',
    'shortlisted': darkMode ? 'bg-green-500/20 text-green-300' : 'bg-green-100 text-green-700',
    'rejected': darkMode ? 'bg-red-500/20 text-red-300' : 'bg-red-100 text-red-700',
    'hired': darkMode ? 'bg-purple-500/20 text-purple-300' : 'bg-purple-100 text-purple-700',
    'new application': darkMode ? 'bg-blue-500/20 text-blue-300' : 'bg-blue-100 text-blue-700',
  };

  const status = candidate.status.toLowerCase();
  const statusColor = statusColors[status] || statusColors['pending'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      exit={{ opacity: 0, x: -20 }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className={`p-4 rounded-xl border transition-all cursor-pointer ${
        darkMode ? 'bg-gray-800/60 border-gray-700 hover:border-indigo-500' : 'bg-white border-gray-200 hover:border-blue-400'
      } backdrop-blur-sm`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            darkMode ? 'bg-indigo-900/30 text-indigo-300' : 'bg-indigo-100 text-indigo-600'
          } text-lg font-semibold`}>
            {candidate.name.charAt(0)}
          </div>
          <div>
            <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              {candidate.name}
            </h3>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {candidate.role} • {candidate.experience || '0'} yrs
            </p>
          </div>
        </div>
        <div className="text-right">
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusColor}`}>
            {candidate.status}
          </span>
          <p className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
            Applied: {new Date(candidate.appliedDate).toLocaleDateString()}
          </p>
        </div>
      </div>
      
      {candidate.screeningScore && (
        <div className="mt-3 flex items-center">
          <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700 mr-2">
            <div 
              className="bg-blue-600 h-2.5 rounded-full" 
              style={{ width: `${candidate.screeningScore}%` }}
            ></div>
          </div>
          <span className={`text-xs font-medium ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
            {candidate.screeningScore}%
          </span>
        </div>
      )}
    </motion.div>
  );
};

// Main Dashboard component
const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { candidates, loading, error } = useSelector((state) => state.candidates);
  const { user } = useSelector((state) => state.auth);
  const { theme } = useSelector((state) => state.ui);

  const [monthlyData, setMonthlyData] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [chartType, setChartType] = useState('bar');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');

  const isDarkMode = theme === 'dark';

  useEffect(() => {
    dispatch(fetchCandidates());
  }, [dispatch]);

  // Monthly application data - FIXED VERSION
  useEffect(() => {
    if (!candidates || candidates.length === 0) return;

    const monthlyStats = {};
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    
    // Initialize data for the last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentYear, currentMonth - i, 1);
      const monthName = date.toLocaleString('default', { month: 'short' });
      const monthYearKey = `${monthName}-${date.getFullYear()}`;
      
      monthlyStats[monthYearKey] = {
        month: monthName,
        year: date.getFullYear(),
        applications: 0,
        shortlisted: 0,
        rejected: 0,
        hired: 0,
      };
    }

    // Process each candidate
    candidates.forEach(candidate => {
      if (!candidate.appliedDate) return;
      
      const appliedDate = new Date(candidate.appliedDate);
      const monthName = appliedDate.toLocaleString('default', { month: 'short' });
      const monthYearKey = `${monthName}-${appliedDate.getFullYear()}`;
      
      // Only count if within the last 6 months
      if (monthlyStats[monthYearKey]) {
        monthlyStats[monthYearKey].applications++;
        
        const status = candidate.status.toLowerCase();
        if (status === 'shortlisted') monthlyStats[monthYearKey].shortlisted++;
        if (status === 'rejected') monthlyStats[monthYearKey].rejected++;
        if (status === 'hired') monthlyStats[monthYearKey].hired++;
      }
    });

    // Convert to array and sort by year and month
    const result = Object.values(monthlyStats).sort((a, b) => {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      if (a.year !== b.year) return a.year - b.year;
      return months.indexOf(a.month) - months.indexOf(b.month);
    });

    setMonthlyData(result);
  }, [candidates]);

  // Stats summary
  const stats = useMemo(() => ({
    total: candidates?.length || 0,
    pending: candidates?.filter(c => 
      c.status.toLowerCase() === 'pending' || 
      c.status.toLowerCase() === 'new application'
    ).length || 0,
    shortlisted: candidates?.filter(c => c.status.toLowerCase() === 'shortlisted').length || 0,
    rejected: candidates?.filter(c => c.status.toLowerCase() === 'rejected').length || 0,
    hired: candidates?.filter(c => c.status.toLowerCase() === 'hired').length || 0,
    avgExperience: candidates?.length
      ? candidates.reduce((sum, c) => sum + (c.experience || 0), 0) / candidates.length
      : 0,
    avgSalary: candidates?.length
      ? candidates.reduce((sum, c) => sum + (c.expectedSalary || 0), 0) / candidates.length
      : 0,
  }), [candidates]);

  // Month-to-month changes
  const changes = useMemo(() => {
    if (!monthlyData || monthlyData.length < 2) {
      return {
        total: { value: '0%', type: 'neutral' },
        pending: { value: '0%', type: 'neutral' },
        shortlisted: { value: '0%', type: 'neutral' },
        rejected: { value: '0%', type: 'neutral' },
        hired: { value: '0%', type: 'neutral' },
      };
    }

    const currentMonth = monthlyData[monthlyData.length - 1];
    const previousMonth = monthlyData[monthlyData.length - 2];

    const calculateChange = (current, previous) => {
      if (!previous || previous === 0) {
        return current > 0
          ? { value: '+100%', type: 'positive' }
          : { value: '0%', type: 'neutral' };
      }
      const change = ((current - previous) / previous) * 100;
      return {
        value: `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`,
        type: change >= 0 ? 'positive' : 'negative',
      };
    };

    return {
      total: calculateChange(currentMonth.applications, previousMonth.applications),
      pending: { value: '0%', type: 'neutral' }, // Pending doesn't change month-to-month
      shortlisted: calculateChange(currentMonth.shortlisted, previousMonth.shortlisted),
      rejected: calculateChange(currentMonth.rejected, previousMonth.rejected),
      hired: calculateChange(currentMonth.hired, previousMonth.hired),
    };
  }, [monthlyData]);

  const handleQuickAction = useCallback((action) => {
    switch(action) {
      case 'candidates':
        navigate('/candidates');
        break;
      case 'users':
        navigate('/users');
        break;
      case 'analytics':
        navigate('/analytics');
        break;
      case 'settings':
        navigate('/settings');
        break;
      default:
        console.log('Quick action:', action);
    }
  }, [navigate]);

  const hiringFunnelEfficiency = useMemo(() => {
    if (stats.total === 0) return 0;
    return ((stats.hired / stats.total) * 100).toFixed(1);
  }, [stats]);

  const topCandidates = useMemo(() => {
    return candidates
      .filter(c => c.status.toLowerCase() === 'shortlisted' || c.status.toLowerCase() === 'pending')
      .sort((a, b) => {
        const aScore = a.screeningScore || (a.starRating ? a.starRating * 20 : 0);
        const bScore = b.screeningScore || (b.starRating ? b.starRating * 20 : 0);
        return bScore - aScore;
      })
      .slice(0, 5);
  }, [candidates]);

  const filteredCandidates = useMemo(() => {
    return candidates.filter(candidate => {
      const matchesSearch = candidate.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           candidate.role.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || candidate.status.toLowerCase() === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [candidates, searchQuery, statusFilter]);

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'
      }`}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto"
          ></motion.div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-lg"
          >
            Loading dashboard data...
          </motion.p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'
      }`}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <p className="text-red-500 text-lg">Error loading dashboard: {error}</p>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => dispatch(fetchCandidates())}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-500 ${
      theme === 'dark' 
          ? 'bg-gradient-to-br from-[#0B0E11] to-[#111418] text-white'
          : 'bg-gradient-to-br from-slate-50 to-blue-50 text-gray-900'
    } p-4 sm:p-6 lg:p-8`}>
    
      {/* Main Content Container */}
      <div className="space-y-8 max-w-[1800px] mx-auto">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <motion.h1 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="font-bold text-3xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
              >
                Hello, {user?.name || 'User'}! 
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className={`text-sm sm:text-md ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}
              >
                Here's a comprehensive overview of your hiring pipeline.
              </motion.p>
            </div>
            
            {/* Dashboard Tabs */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className={`flex space-x-1 p-1 rounded-xl ${isDarkMode ? 'bg-gray-800/60' : 'bg-white/80'} backdrop-blur-sm border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} shadow-sm`}
            >
              {['overview', 'analytics', 'candidates'].map((tab) => (
                <motion.button
                  key={tab}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    activeTab === tab
                      ? isDarkMode 
                        ? 'bg-indigo-600 text-white shadow-md' 
                        : 'bg-indigo-100 text-indigo-700 shadow-md'
                      : isDarkMode 
                        ? 'text-gray-300 hover:text-white' 
                        : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </motion.button>
              ))}
            </motion.div>
          </div>
        </motion.div>

        {/* Dynamic content based on activeTab */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            {activeTab === 'overview' && (
              <>
                {/* Stats Grid */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5"
                >
                  <StatsCard
                    title="Total Candidates"
                    value={stats.total}
                    icon={UsersIcon}
                    color="blue"
                    change={changes.total.value}
                    changeType={changes.total.type}
                    darkMode={isDarkMode}
                    onClick={() => navigate('/candidates')}
                  />
                  <StatsCard
                    title="Pending Review"
                    value={stats.pending}
                    icon={ClockIcon}
                    color="amber"
                    change={changes.pending.value}
                    changeType={changes.pending.type}
                    darkMode={isDarkMode}
                    onClick={() => navigate('/candidates')}
                  />
                  <StatsCard
                    title="Shortlisted"
                    value={stats.shortlisted}
                    icon={ClipboardDocumentListIcon}
                    color="green"
                    change={changes.shortlisted.value}
                    changeType={changes.shortlisted.type}
                    darkMode={isDarkMode}
                    onClick={() => navigate('/candidates')}
                  />
                  <StatsCard
                    title="Hired"
                    value={stats.hired}
                    icon={TrophyIcon}
                    color="purple"
                    change={changes.hired.value}
                    changeType={changes.hired.type}
                    darkMode={isDarkMode}
                    onClick={() => navigate('/candidates')}
                  />
                  <StatsCard
                    title="Avg Experience"
                    value={stats.avgExperience.toFixed(1) + ' yrs'}
                    icon={BriefcaseIcon}
                    color="indigo"
                    darkMode={isDarkMode}
                  />
                  <StatsCard
                    title="Avg Expected Salary"
                    value={stats.avgSalary ? '$' + Math.round(stats.avgSalary / 1000) + 'k' : 'N/A'}
                    icon={CurrencyDollarIcon}
                    color="pink"
                    darkMode={isDarkMode}
                  />
                </motion.div>

                {/* Main Dashboard Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
                  {/* Left Column - Charts */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Applications Overview Chart */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.3 }}
                      className={`p-6 rounded-2xl shadow-lg border ${
                        isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
                        <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          Application Activity
                        </h2>
                        <div className="flex items-center gap-2">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setChartType(chartType === 'bar' ? 'pie' : 'bar')}
                            className={`p-2 rounded-lg ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'}`}
                            aria-label="Toggle chart type"
                          >
                            <ArrowsPointingOutIcon className="w-5 h-5" />
                          </motion.button>
                          <div className="flex items-center text-sm font-semibold text-green-500">
                            <span>Monthly Overview</span>
                            <ArrowTrendingUpIcon className="w-5 h-5 ml-1" />
                          </div>
                        </div>
                      </div>
                      <ActivityChart type={chartType} darkMode={isDarkMode} data={stats} monthlyData={monthlyData} />
                    </motion.div>

                    {/* Experience Distribution Chart */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.4 }}
                      className={`p-6 rounded-2xl shadow-lg border ${
                        isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                      }`}
                    >
                      <h2 className={`text-xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        Experience Distribution
                      </h2>
                      <ExperienceDistributionChart darkMode={isDarkMode} candidates={candidates} />
                    </motion.div>
                  </div>

                  {/* Right Column - Status Distribution and Quick Actions */}
                  <div className="space-y-6">
                    {/* Hiring Funnel & Status */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.4 }}
                      className={`p-6 rounded-2xl shadow-lg border ${
                        isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                      }`}
                    >
                      <h2 className={`text-xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        Hiring Funnel
                      </h2>
                      <div className="flex justify-around items-center space-x-4 mb-4">
                        <motion.div 
                          className="flex flex-col items-center"
                          whileHover={{ scale: 1.05 }}
                        >
                          <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-100 text-blue-600'} mb-2`}>
                            <FunnelIcon className="w-6 h-6" />
                          </div>
                          <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Total</span>
                          <span className="font-bold text-lg">{stats.total}</span>
                        </motion.div>
                        <div className="w-8 h-px bg-gray-400"></div>
                        <motion.div 
                          className="flex flex-col items-center"
                          whileHover={{ scale: 1.05 }}
                        >
                          <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-green-900/30 text-green-300' : 'bg-green-100 text-green-600'} mb-2`}>
                            <ClipboardDocumentListIcon className="w-6 h-6" />
                          </div>
                          <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Shortlisted</span>
                          <span className="font-bold text-lg">{stats.shortlisted}</span>
                        </motion.div>
                        <div className="w-8 h-px bg-gray-400"></div>
                        <motion.div 
                          className="flex flex-col items-center"
                          whileHover={{ scale: 1.05 }}
                        >
                          <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-purple-900/30 text-purple-300' : 'bg-purple-100 text-purple-600'} mb-2`}>
                            <TrophyIcon className="w-6 h-6" />
                          </div>
                          <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Hired</span>
                          <span className="font-bold text-lg">{stats.hired}</span>
                        </motion.div>
                      </div>
                      <div className="mt-6 bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                        <motion.div 
                          className="bg-gradient-to-r from-blue-500 to-purple-600 h-2.5 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${hiringFunnelEfficiency}%` }}
                          transition={{ duration: 1, delay: 0.5 }}
                        ></motion.div>
                      </div>
                      <div className="mt-4 text-center">
                        <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          Hiring Funnel Efficiency: <span className="font-bold">{hiringFunnelEfficiency}%</span>
                        </p>
                      </div>
                    </motion.div>

                    {/* Quick Actions */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.5 }}
                      className={`p-6 rounded-2xl shadow-lg border ${
                        isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                      }`}
                    >
                      <h2 className={`text-xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        Quick Actions
                      </h2>
                      <div className="grid grid-cols-2 gap-3">
                        <QuickActionButton
                          icon={UsersIcon}
                          text="View Candidates"
                          color="blue"
                          onClick={() => handleQuickAction('candidates')}
                        />
                        <QuickActionButton
                          icon={ChartBarIcon}
                          text="View Analytics"
                          color="amber"
                          onClick={() => handleQuickAction('analytics')}
                        />
                        <QuickActionButton
                          icon={UserGroupIcon}
                          text="Manage Users"
                          color="green"
                          onClick={() => handleQuickAction('users')}
                        />
                        <QuickActionButton
                          icon={CogIcon}
                          text="App Settings"
                          color="purple"
                          onClick={() => handleQuickAction('settings')}
                        />
                      </div>
                    </motion.div>
                  </div>
                </div>

                {/* Top Candidates and Hiring Timeline */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                  {/* Top Candidates */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.6 }}
                    className={`p-6 rounded-2xl shadow-lg border ${
                      isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-6">
                      <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        Top Candidates to Review
                      </h2>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate('/candidates')}
                        className={`text-sm font-medium px-3 py-1 rounded-lg ${
                          isDarkMode 
                            ? 'bg-indigo-600 text-white hover:bg-indigo-500' 
                            : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                        }`}
                      >
                        View All
                      </motion.button>
                    </div>
                    <div className="space-y-4">
                      <AnimatePresence>
                        {topCandidates.length > 0 ? (
                          topCandidates.map((candidate, index) => (
                            <motion.div
                              key={candidate._id || index}
                              layout
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                              transition={{ duration: 0.3, delay: index * 0.05 }}
                              className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                                isDarkMode ? 'bg-gray-700/50 border-gray-600 hover:border-indigo-500' : 'bg-gray-100/50 border-gray-200 hover:border-blue-400'
                              }`}
                            >
                              <div className="flex items-center space-x-4">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                                  isDarkMode ? 'bg-indigo-900/30 text-indigo-300' : 'bg-indigo-100 text-indigo-600'
                                } text-lg font-semibold`}>
                                  {candidate.name.charAt(0)}
                                </div>
                                <div>
                                  <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                    {candidate.name}
                                  </p>
                                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                    {candidate.role} • {candidate.experience || '0'} yrs
                                  </p>
                                </div>
                              </div>
                              <div className="text-right flex items-center gap-4">
                                <div>
                                  <p className={`font-bold ${isDarkMode ? 'text-amber-400' : 'text-amber-600'}`}>
                                    {candidate.screeningScore || (candidate.starRating ? candidate.starRating * 20 : 'N/A')}%
                                  </p>
                                  <div className="flex items-center justify-end space-x-1 mt-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <StarIcon
                                        key={star}
                                        className={`w-4 h-4 transition-colors ${
                                          star <= (candidate.starRating || 0)
                                            ? isDarkMode ? 'text-yellow-400' : 'text-yellow-500'
                                            : isDarkMode ? 'text-gray-600' : 'text-gray-300'
                                        }`}
                                        fill={star <= (candidate.starRating || 0) ? 'currentColor' : 'none'}
                                      />
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          ))
                        ) : (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className={`text-center py-8 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}
                          >
                            No top candidates to display.
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>

                  {/* Hiring Timeline Chart */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.7 }}
                    className={`p-6 rounded-2xl shadow-lg border ${
                      isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                    }`}
                    >
                    <h2 className={`text-xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      Time to Hire (Days)
                    </h2>
                    <HiringTimelineChart darkMode={isDarkMode} candidates={candidates} />
                  </motion.div>
                </div>
              </>
            )}

            {activeTab === 'analytics' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className={`p-6 rounded-2xl shadow-lg border ${
                      isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                    }`}
                  >
                    <h2 className={`text-xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      Candidate Sources
                    </h2>
                    <SourceDistributionChart darkMode={isDarkMode} candidates={candidates} />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className={`p-6 rounded-2xl shadow-lg border ${
                      isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                    }`}
                  >
                    <h2 className={`text-xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      Top Skills Radar
                    </h2>
                    <SkillsRadarChart darkMode={isDarkMode} candidates={candidates} />
                  </motion.div>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className={`p-6 rounded-2xl shadow-lg border ${
                    isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  }`}
                >
                  <h2 className={`text-xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Time to Hire (Days)
                  </h2>
                  <HiringTimelineChart darkMode={isDarkMode} candidates={candidates} />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                  className={`p-6 rounded-2xl shadow-lg border ${
                    isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  }`}
                >
                  <h2 className={`text-xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Experience Distribution
                    </h2>
                  <ExperienceDistributionChart darkMode={isDarkMode} candidates={candidates} />
                </motion.div>
              </motion.div>
            )}

            {activeTab === 'candidates' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="space-y-6"
              >
                {/* Filters and Search */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className={`p-6 rounded-2xl shadow-lg border ${
                    isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      Candidate List ({filteredCandidates.length})
                    </h2>
                    
                    <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                      <div className={`relative flex-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                        <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Search candidates..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className={`w-full pl-10 pr-4 py-2 rounded-lg border focus:ring-2 focus:outline-none ${
                            isDarkMode 
                              ? 'bg-gray-700 border-gray-600 focus:ring-blue-500 focus:border-blue-500' 
                              : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-400'
                          }`}
                        />
                      </div>
                      
                      <div className="flex gap-2">
                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className={`px-3 py-2 rounded-lg border focus:ring-2 focus:outline-none ${
                            isDarkMode 
                              ? 'bg-gray-700 border-gray-600 focus:ring-blue-500 focus:border-blue-500' 
                              : 'bg-white border-gray-300 focus:ring-blue-400 focus:border-blue-400'
                          }`}
                        >
                          <option value="all">All Statuses</option>
                          <option value="pending">Pending</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="rejected">Rejected</option>
                          <option value="hired">Hired</option>
                          <option value="new application">New Application</option>
                        </select>
                        
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            setSearchQuery('');
                            setStatusFilter('all');
                          }}
                          className={`px-3 py-2 rounded-lg border flex items-center gap-1 ${
                            isDarkMode 
                              ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' 
                              : 'bg-white border-gray-300 hover:bg-gray-100'
                          }`}
                        >
                          <AdjustmentsHorizontalIcon className="w-4 h-4" />
                          Reset
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Candidate Cards */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className={`p-6 rounded-2xl shadow-lg border ${
                    isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <AnimatePresence>
                      {filteredCandidates.length > 0 ? (
                        filteredCandidates.map((candidate, index) => (
                          <CandidateCard
                            key={candidate._id || index}
                            candidate={candidate}
                            index={index}
                            darkMode={isDarkMode}
                            onClick={() => navigate(`/candidates`)}
                          />
                        ))
                      ) : (
                        <motion.div
                            key="dashboard-empty-candidates"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className={`col-span-2 text-center py-12 rounded-xl border-2 border-dashed ${
                              isDarkMode ? 'border-gray-700 text-gray-400' : 'border-gray-300 text-gray-500'
                            }`}
                          >
                            <UsersIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">No candidates found</p>
                            <p className="text-sm mt-1">
                              Try adjusting your search or filter criteria
                            </p>
                          </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Dashboard;