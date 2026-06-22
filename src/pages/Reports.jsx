import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, Radar, RadarChart,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, ComposedChart, ScatterChart, Scatter,
  FunnelChart, Funnel
} from 'recharts';
import {
  DocumentTextIcon,
  UserGroupIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  CalendarIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  MagnifyingGlassIcon,
  ClockIcon,
  CurrencyDollarIcon,
  AcademicCapIcon,
  MapPinIcon,
  BriefcaseIcon,
  UserIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon,
  ChartPieIcon,
  BuildingOfficeIcon,
  ArrowRightCircleIcon,
  EnvelopeIcon,
  PhoneIcon
} from '@heroicons/react/24/outline';
import { fetchUsers } from '../store/slices/userSlice'; // Adjust path as needed

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899', '#6366F1', '#84CC16', '#F97316'];

// Custom tooltip for charts
const CustomTooltip = ({ active, payload, label, theme }) => {
  if (active && payload && payload.length) {
    return (
      <div className={`p-3 rounded-lg shadow-lg ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'}`}>
        <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`} style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// MetricCard Component
const MetricCard = ({ title, value, icon, color, change, changeValue, theme, onClick }) => {
  const colorClasses = {
    blue: theme === 'dark' ? 'text-blue-400 bg-blue-900/30' : 'text-blue-500 bg-blue-100',
    green: theme === 'dark' ? 'text-green-400 bg-green-900/30' : 'text-green-500 bg-green-100',
    purple: theme === 'dark' ? 'text-purple-400 bg-purple-900/30' : 'text-purple-500 bg-purple-100',
    yellow: theme === 'dark' ? 'text-yellow-400 bg-yellow-900/30' : 'text-yellow-500 bg-yellow-100',
    red: theme === 'dark' ? 'text-red-400 bg-red-900/30' : 'text-red-500 bg-red-100',
    pink: theme === 'dark' ? 'text-pink-400 bg-pink-900/30' : 'text-pink-500 bg-pink-100',
    indigo: theme === 'dark' ? 'text-indigo-400 bg-indigo-900/30' : 'text-indigo-500 bg-indigo-100',
    emerald: theme === 'dark' ? 'text-emerald-400 bg-emerald-900/30' : 'text-emerald-500 bg-emerald-100',
    amber: theme === 'dark' ? 'text-amber-400 bg-amber-900/30' : 'text-amber-500 bg-amber-100'
  };

  return (
    <div 
      className={`p-4 rounded-lg shadow transition-all duration-200 ${theme === 'dark' ? 'bg-gray-800 border border-gray-700 hover:border-blue-400' : 'bg-white hover:border-blue-500'} ${onClick ? 'cursor-pointer hover:shadow-md' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-center">
        <div className={`p-2 rounded-full ${colorClasses[color]}`}>
          {icon}
        </div>
        <div className="ml-4">
          <h3 className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-505'}`}>{title}</h3>
          <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{value}</p>
          {change && (
            <div className={`flex items-center text-xs ${change === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              {change === 'up' ? <ArrowTrendingUpIcon className="w-4 h-4 mr-1" /> : <ArrowTrendingDownIcon className="w-4 h-4 mr-1" />}
              {changeValue || (change === 'up' ? 'Increased' : 'Decreased')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// FilterDropdown Component
const FilterDropdown = ({ label, value, onChange, options, optionLabels = {}, theme }) => {
  return (
    <div>
      <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          theme === 'dark' 
            ? 'bg-gray-700 border-gray-600 text-white' 
            : 'bg-white border-gray-300 text-gray-900'
        }`}
      >
        {options.map(option => (
          <option key={option} value={option}>
            {optionLabels[option] || option.charAt(0).toUpperCase() + option.slice(1)}
          </option>
        ))}
      </select>
    </div>
  );
};

// DateRangePicker Component
const DateRangePicker = ({ dateRange, setDateRange, theme }) => {
  return (
    <div>
      <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Date Range</label>
      <div className="flex gap-2">
        <input
          type="date"
          value={dateRange.start}
          onChange={e => setDateRange({ ...dateRange, start: e.target.value })}
          className={`border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            theme === 'dark' 
              ? 'bg-gray-700 border-gray-600 text-white' 
              : 'bg-white border-gray-300 text-gray-900'
          }`}
        />
        <span className={`self-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>to</span>
        <input
          type="date"
          value={dateRange.end}
          onChange={e => setDateRange({ ...dateRange, end: e.target.value })}
          className={`border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            theme === 'dark' 
              ? 'bg-gray-700 border-gray-600 text-white' 
              : 'bg-white border-gray-300 text-gray-900'
          }`}
        />
      </div>
    </div>
  );
};

// ViewToggle Component
const ViewToggle = ({ view, setView, theme }) => {
  const views = [
    { id: 'overview', label: 'Overview', icon: <ChartBarIcon className="w-4 h-4" /> },
    { id: 'detailed', label: 'Detailed Analytics', icon: <ChartPieIcon className="w-4 h-4" /> },
    // { id: 'recruiter', label: 'Recruiter Performance', icon: <UserIcon className="w-4 h-4" /> },
    { id: 'pipeline', label: 'Pipeline Analysis', icon: <ArrowPathIcon className="w-4 h-4" /> },
    // { id: 'interviews', label: 'Interview Analytics', icon: <AcademicCapIcon className="w-4 h-4" /> },
    { id: 'sources', label: 'Source Analysis', icon: <MapPinIcon className="w-4 h-4" /> }
  ];

  return (
    <div className={`flex flex-wrap gap-2 mb-6 p-2 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
      {views.map((v) => (
        <button
          key={v.id}
          className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
            view === v.id 
              ? 'bg-blue-500 text-white' 
              : theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-200'
          }`}
          onClick={() => setView(v.id)}
        >
          {v.icon}
          {v.label}
        </button>
      ))}
    </div>
  );
};

// StatusFlow Component
const StatusFlow = ({ metrics, theme }) => {
  const statusColors = {
    pending: theme === 'dark' ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-100 text-blue-800',
    shortlisted: theme === 'dark' ? 'bg-yellow-900/30 text-yellow-300' : 'bg-yellow-100 text-yellow-800',
    interview: theme === 'dark' ? 'bg-purple-900/30 text-purple-300' : 'bg-purple-100 text-purple-800',
    hired: theme === 'dark' ? 'bg-green-900/30 text-green-300' : 'bg-green-100 text-green-800',
    rejected: theme === 'dark' ? 'bg-red-900/30 text-red-300' : 'bg-red-100 text-red-800'
  };

  return (
    <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
      <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Candidate Status Flow</h3>
      <div className="flex flex-wrap justify-around items-center py-4 gap-4">
        <div className={`text-center p-4 rounded-lg min-w-[120px] ${statusColors.pending}`}>
          <div className="text-2xl font-bold">{metrics.pendingCandidates}</div>
          <div className="text-sm">Pending</div>
        </div>
        
        <ArrowRightCircleIcon className={`w-6 h-6 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`} />
        
        <div className={`text-center p-4 rounded-lg min-w-[120px] ${statusColors.shortlisted}`}>
          <div className="text-2xl font-bold">{metrics.shortlistedCandidates}</div>
          <div className="text-sm">Shortlisted</div>
        </div>
        
        <ArrowRightCircleIcon className={`w-6 h-6 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`} />
        
        <div className={`text-center p-4 rounded-lg min-w-[120px] ${statusColors.interview}`}>
          <div className="text-2xl font-bold">{metrics.interviewScheduled}</div>
          <div className="text-sm">Interview</div>
        </div>
        
        <ArrowRightCircleIcon className={`w-6 h-6 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`} />
        
        <div className={`text-center p-4 rounded-lg min-w-[120px] ${statusColors.hired}`}>
          <div className="text-2xl font-bold">{metrics.hiredCandidates}</div>
          <div className="text-sm">Hired</div>
        </div>
        
        <ArrowRightCircleIcon className={`w-6 h-6 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`} />
        
        <div className={`text-center p-4 rounded-lg min-w-[120px] ${statusColors.rejected}`}>
          <div className="text-2xl font-bold">{metrics.rejectedCandidates}</div>
          <div className="text-sm">Rejected</div>
        </div>
      </div>
    </div>
  );
};

// RecruiterPerformance Component - Updated to use actual user data
// RecruiterPerformance Component - Updated to use actual user data
const RecruiterPerformance = ({ recruiterData, theme, users }) => {
  // Merge recruiter performance data with actual user details
  const enhancedRecruiterData = useMemo(() => {
    return recruiterData.map(recruiter => {
      // Find matching user by name (you might want to match by ID if available)
      const userDetails = users.find(user => 
        user.name === recruiter.name || 
        user._id === recruiter.id ||
        user.email?.includes(recruiter.name?.toLowerCase())
      );
      
      return {
        ...recruiter,
        // User details from userSlice
        profileImage: userDetails?.profileImage,
        position: userDetails?.position || 'Recruiter',
        email: userDetails?.email,
        phone: userDetails?.phone,
        department: userDetails?.department,
        // Fallback to performance data if user details not available
        ...(!userDetails && {
          email: `${recruiter.name?.toLowerCase().replace(/\s+/g, '.')}@company.com`,
          phone: '+1 (555) 000-0000',
          department: 'Recruitment'
        })
      };
    });
  }, [recruiterData, users]);

  // If no recruiter data but we have users, create basic performance data
  const displayData = useMemo(() => {
   if (enhancedRecruiterData.length > 0) {
    return enhancedRecruiterData.map(r => ({
      ...r,
      displayLabel: r.name  // <-- add this
    }));
  }
    
    // Fallback: create basic performance data from users with recruiter role
    return users
      .filter(user => user.role === 'recruiter')
      .map(user => ({
        name: user.name,
          displayLabel: user.name,  // <-- add this
        profileImage: user.profileImage,
        position: user.position,
        email: user.email,
        phone: user.phone,
        department: user.department,
        totalCandidates: 0,
        hiredCandidates: 0,
        conversionRate: 0,
        avgTimeToHire: 0,
        avgSalary: 0
      }));
  }, [enhancedRecruiterData, users]);

  return (
    <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
      <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Recruiter Performance</h3>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className={`${theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
              <th className="p-3 text-left">Recruiter</th>
              <th className="p-3 text-left">Contact</th>
              <th className="p-3 text-left">Department</th>
              <th className="p-3 text-left">Candidates</th>
              <th className="p-3 text-left">Hired</th>
              <th className="p-3 text-left">Recruiter Name</th>
              <th className="p-3 text-left">Conversion Rate</th>
              <th className="p-3 text-left">Avg. Time to Hire</th>
              <th className="p-3 text-left">Avg. Salary</th>
            </tr>
          </thead>
          <tbody>
            {displayData.map((recruiter, index) => (
              <tr key={index} className={index % 2 === 0 ? (theme === 'dark' ? 'bg-gray-800' : 'bg-white') : (theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50')}>
                <td className="p-3 font-medium">
                  <div className="flex items-center">
                    {recruiter.profileImage ? (
                      <img src={recruiter.profileImage} alt={recruiter.name} className="w-8 h-8 rounded-full mr-2" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white mr-2">
                        {recruiter.name?.charAt(0) || 'R'}
                      </div>
                    )}
                    <div>
                      <div>{recruiter.name}</div>
                      <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        {recruiter.position}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="p-3">
                  <div className="flex flex-col">
                    <div className="flex items-center">
                      <EnvelopeIcon className="w-4 h-4 mr-1" />
                      <span className="text-sm">{recruiter.email}</span>
                    </div>
                    {recruiter.phone && (
                      <div className="flex items-center mt-1">
                        <PhoneIcon className="w-4 h-4 mr-1" />
                        <span className="text-sm">{recruiter.phone}</span>
                      </div>
                    )}
                  </div>
                </td>
                <td className="p-3">{recruiter.department}</td>
                <td className="p-3">{recruiter.totalCandidates}</td>
                <td className="p-3">{recruiter.hiredCandidates}</td>
                <td className="p-3">{recruiter.displayLabel}</td>
                <td className="p-3">
                  <div className="flex items-center">
                    <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full" 
                        style={{ width: `${Math.min(recruiter.conversionRate, 100)}%` }}
                      ></div>
                    </div>
                    {recruiter.conversionRate}%
                  </div>
                </td>
                <td className="p-3">{recruiter.avgTimeToHire} days</td>
                <td className="p-3">${recruiter.avgSalary?.toLocaleString() || '0'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// InterviewPerformance Component
const InterviewPerformance = ({ interviewData, theme }) => {
  return (
    <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
      <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Interview Stage Performance</h3>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className={`${theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
              <th className="p-3 text-left">Stage</th>
              <th className="p-3 text-left">Scheduled</th>
              <th className="p-3 text-left">Completed</th>
              <th className="p-3 text-left">Cancelled</th>
              <th className="p-3 text-left">Avg. Rating</th>
              <th className="p-3 text-left">Conversion Rate</th>
            </tr>
          </thead>
          <tbody>
            {interviewData.map((stage, index) => (
              <tr key={index} className={index % 2 === 0 ? (theme === 'dark' ? 'bg-gray-800' : 'bg-white') : (theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50')}>
                <td className="p-3 font-medium">{stage.stage}</td>
                <td className="p-3">{stage.scheduled}</td>
                <td className="p-3">{stage.completed}</td>
                <td className="p-3">{stage.cancelled || 0}</td>
                <td className="p-3">
                  {stage.avgRating ? (
                    <div className="flex items-center">
                      {stage.avgRating}/5
                      <div className="ml-2 flex">
                        {[...Array(5)].map((_, i) => (
                          <svg key={i} className={`w-4 h-4 ${i < Math.round(stage.avgRating) ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                    </div>
                  ) : 'N/A'}
                </td>
                <td className="p-3">
                  {stage.conversionRate ? `${stage.conversionRate}%` : 'N/A'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// PipelineAnalysis Component
const PipelineAnalysis = ({ pipelineData, theme }) => {
  return (
    <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
      <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Pipeline Analysis</h3>
      <ResponsiveContainer width="100%" height={400}>
        <FunnelChart>
          <Tooltip content={<CustomTooltip theme={theme} />} />
          <Funnel
            dataKey="value"
            data={pipelineData}
            isAnimationActive
          >
            {pipelineData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Funnel>
        </FunnelChart>
      </ResponsiveContainer>
    </div>
  );
};

// SourceEffectiveness Component
const SourceEffectiveness = ({ sourceData, theme }) => {
  return (
    <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
      <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Source Effectiveness</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={sourceData}>
          <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#444' : '#e5e5e5'} />
          <XAxis 
            dataKey="source" 
            stroke={theme === 'dark' ? '#fff' : '#000'}
            tick={{ fill: theme === 'dark' ? '#fff' : '#000' }}
          />
          <YAxis 
            stroke={theme === 'dark' ? '#fff' : '#000'}
            tick={{ fill: theme === 'dark' ? '#fff' : '#000' }}
          />
          <Tooltip content={<CustomTooltip theme={theme} />} />
          <Bar dataKey="count" fill="#4F46E5" name="Candidates" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// TimeToHireAnalysis Component
const TimeToHireAnalysis = ({ metrics, theme }) => {
  const timeToHireData = [
    { range: '0-15 days', value: metrics.avgTimeToHire <= 15 ? metrics.hiredCandidates : 0 },
    { range: '16-30 days', value: metrics.avgTimeToHire > 15 && metrics.avgTimeToHire <= 30 ? metrics.hiredCandidates : 0 },
    { range: '31-45 days', value: metrics.avgTimeToHire > 30 && metrics.avgTimeToHire <= 45 ? metrics.hiredCandidates : 0 },
    { range: '45+ days', value: metrics.avgTimeToHire > 45 ? metrics.hiredCandidates : 0 },
  ];

  return (
    <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
      <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Time to Hire Analysis</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={timeToHireData}>
          <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#444' : '#e5e5e5'} />
          <XAxis 
            dataKey="range" 
            stroke={theme === 'dark' ? '#fff' : '#000'}
            tick={{ fill: theme === 'dark' ? '#fff' : '#000' }}
          />
          <YAxis 
            stroke={theme === 'dark' ? '#fff' : '#000'}
            tick={{ fill: theme === 'dark' ? '#fff' : '#000' }}
          />
          <Tooltip content={<CustomTooltip theme={theme} />} />
          <Bar dataKey="value" fill="#10B981" name="Hires" />
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-4 text-center">
        <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
          Average Time to Hire: <span className="font-bold">{metrics.avgTimeToHire} days</span>
        </p>
      </div>
    </div>
  );
};

// CandidateQualityScore Component
const CandidateQualityScore = ({ filteredCandidates, theme }) => {
  const qualityData = [
    { score: 'High (80-100%)', count: filteredCandidates.filter(c => (c.matchScore || 0) >= 80).length },
    { score: 'Medium (60-79%)', count: filteredCandidates.filter(c => (c.matchScore || 0) >= 60 && (c.matchScore || 0) < 80).length },
    { score: 'Low (40-59%)', count: filteredCandidates.filter(c => (c.matchScore || 0) >= 40 && (c.matchScore || 0) < 60).length },
    { score: 'Poor (<40%)', count: filteredCandidates.filter(c => (c.matchScore || 0) < 40).length },
  ];

  return (
    <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
      <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Candidate Quality Score</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={qualityData}
            cx="50%"
            cy="50%"
            outerRadius={100}
            fill="#8884d8"
            dataKey="count"
            label={({ score, percent }) => `${score}: ${(percent * 100).toFixed(0)}%`}
          >
            {qualityData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip theme={theme} />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

// Main RecruitmentAnalytics Component
const RecruitmentAnalytics = () => {
  const { candidates, loading } = useSelector(state => state.candidates);
  const { users = [] } = useSelector(state => state.users || {});
  const { theme } = useSelector((state) => state.ui);
  const dispatch = useDispatch();
  
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [experienceFilter, setExperienceFilter] = useState('all');
  const [recruiterFilter, setRecruiterFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [educationFilter, setEducationFilter] = useState('all');
  const [view, setView] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState(null);

  // Fetch users with recruiter role
  useEffect(() => {
    dispatch(fetchUsers({ role: 'recruiter' }));
  }, [dispatch]);

  // Get recruiters from users - MOVED TO TOP LEVEL
  const recruiters = useMemo(() => {
    return users ? users.filter(user => user.role === 'recruiter') : [];
  }, [users]);

  // Filter candidates based on all criteria
  const filteredCandidates = useMemo(() => {
    if (loading) return [];
    
    let result = [...candidates];
    
    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(candidate => 
        candidate.name?.toLowerCase().includes(term) ||
        candidate.email?.toLowerCase().includes(term) ||
        (candidate.role && candidate.role.toLowerCase().includes(term)) ||
        (candidate.location && candidate.location.toLowerCase().includes(term)) ||
        (candidate.assignedRecruiter && candidate.assignedRecruiter.toLowerCase().includes(term))
      );
    }
    
    // Date range filter
    if (dateRange.start && dateRange.end) {
      const startDate = new Date(dateRange.start);
      const endDate = new Date(dateRange.end);
      result = result.filter(candidate => {
        const appliedDate = new Date(candidate.appliedDate);
        return appliedDate >= startDate && appliedDate <= endDate;
      });
    }
    
    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(candidate => candidate.status === statusFilter);
    }
    
    // Role filter
    if (roleFilter !== 'all') {
      result = result.filter(candidate => candidate.role === roleFilter);
    }
    
    // Location filter
    if (locationFilter !== 'all') {
      result = result.filter(candidate => candidate.location === locationFilter);
    }
    
    // Experience filter
    if (experienceFilter !== 'all') {
      if (experienceFilter === '11+') {
        result = result.filter(candidate => (candidate.experience || 0) >= 11);
      } else {
        const [min, max] = experienceFilter.split('-').map(Number);
        result = result.filter(candidate => {
          const exp = candidate.experience || 0;
          return exp >= min && exp <= max;
        });
      }
    }
    
    // Recruiter filter
    if (recruiterFilter !== 'all') {
      result = result.filter(candidate => candidate.assignedRecruiter === recruiterFilter);
    }
    
    // Source filter
    if (sourceFilter !== 'all') {
      result = result.filter(candidate => candidate.source === sourceFilter);
    }
    
    // Education filter
    if (educationFilter !== 'all') {
      result = result.filter(candidate => {
        const education = candidate.education || [];
        return education.some(edu => 
          edu.degree?.toLowerCase().includes(educationFilter.toLowerCase()) ||
          edu.institution?.toLowerCase().includes(educationFilter.toLowerCase())
        );
      });
    }
    
    return result;
  }, [candidates, dateRange, statusFilter, roleFilter, locationFilter, experienceFilter, recruiterFilter, sourceFilter, educationFilter, searchTerm, loading]);

  // Get unique values for filters - FIXED: No hooks inside useMemo
  const filterOptions = useMemo(() => {
    const statuses = [...new Set(candidates.map(c => c.status).filter(Boolean))];
    const roles = [...new Set(candidates.map(c => c.role).filter(Boolean))];
    const locations = [...new Set(candidates.map(c => c.location).filter(Boolean))];
    const sources = [...new Set(candidates.map(c => c.source).filter(Boolean))];
    
    // Extract education levels
    const educationLevels = [...new Set(
      candidates.flatMap(c => 
        (c.education || []).map(edu => edu.degree).filter(Boolean)
      )
    )].slice().sort();
    
    // Use the recruiters from the top level
    const recruiterNames = recruiters.map(recruiter => recruiter.name).filter(Boolean);
    
    return { statuses, roles, locations, recruiters: recruiterNames, sources, educationLevels };
  }, [candidates, recruiters]); // Added recruiters as dependency

  // Calculate metrics - FIXED: Added recruiters dependency
  const metrics = useMemo(() => {
    const totalCandidates = filteredCandidates.length;
    const hiredCandidates = filteredCandidates.filter(c => c.status === 'Hired' || c.status === 'hired').length;
    const rejectedCandidates = filteredCandidates.filter(c => c.status === 'Rejected' || c.status === 'rejected').length;
    const pendingCandidates = filteredCandidates.filter(c => c.status === 'Pending' || c.status === 'pending').length;
    const shortlistedCandidates = filteredCandidates.filter(c => c.status === 'Shortlisted' || c.status === 'shortlisted').length;
    const interviewScheduled = filteredCandidates.filter(c => c.status === 'Interview Scheduled' || c.status === 'interview').length;
    
    const conversionRate = totalCandidates > 0 ? (hiredCandidates / totalCandidates * 100).toFixed(1) : 0;
    
    const totalExperience = filteredCandidates.reduce((sum, candidate) => sum + (candidate.experience || 0), 0);
    const avgExperience = totalCandidates > 0 ? (totalExperience / totalCandidates).toFixed(1) : 0;
    
    // Time to hire metrics
    const hiredWithOfferDate = filteredCandidates.filter(c => 
      (c.status === 'Hired' || c.status === 'hired') && c.offerDetails?.offeredDate
    );
    const totalTimeToHire = hiredWithOfferDate.reduce((sum, candidate) => {
      const appliedDate = new Date(candidate.appliedDate);
      const offerDate = new Date(candidate.offerDetails.offeredDate);
      return sum + (offerDate - appliedDate);
    }, 0);
    const avgTimeToHire = hiredWithOfferDate.length > 0 
      ? Math.round(totalTimeToHire / hiredWithOfferDate.length / (1000 * 60 * 60 * 24))
      : 0;
    
    // Salary metrics
    const hiredWithSalary = filteredCandidates.filter(c => 
      (c.status === 'Hired' || c.status === 'hired') && c.offerDetails?.offeredSalary
    );
    const totalSalary = hiredWithSalary.reduce((sum, candidate) => sum + (candidate.offerDetails.offeredSalary || 0), 0);
    const avgSalary = hiredWithSalary.length > 0 ? Math.round(totalSalary / hiredWithSalary.length) : 0;
    
    // Source effectiveness
    const sourceCounts = {};
    filteredCandidates.forEach(candidate => {
      const source = candidate.source || 'Unknown';
      sourceCounts[source] = (sourceCounts[source] || 0) + 1;
    });
    
    const mostEffectiveSource = Object.entries(sourceCounts)
      .slice().sort((a, b) => b[1] - a[1])
      .map(([source]) => source)[0] || 'N/A';
    
    // Recruiter performance
    const recruiterPerformance = {};
    filteredCandidates.forEach(candidate => {
      const recruiterName = candidate.assignedRecruiter || 'Unassigned';
      if (!recruiterPerformance[recruiterName]) {
        recruiterPerformance[recruiterName] = {
          total: 0,
          hired: 0,
          timeToHireSum: 0,
          timeToHireCount: 0,
          salarySum: 0,
          salaryCount: 0
        };
      }
      
      recruiterPerformance[recruiterName].total++;
      
      if (candidate.status === 'Hired' || candidate.status === 'hired') {
        recruiterPerformance[recruiterName].hired++;
        
        if (candidate.offerDetails?.offeredDate) {
          const appliedDate = new Date(candidate.appliedDate);
          const offerDate = new Date(candidate.offerDetails.offeredDate);
          const timeToHire = (offerDate - appliedDate) / (1000 * 60 * 60 * 24);
          recruiterPerformance[recruiterName].timeToHireSum += timeToHire;
          recruiterPerformance[recruiterName].timeToHireCount++;
        }
        
        if (candidate.offerDetails?.offeredSalary) {
          recruiterPerformance[recruiterName].salarySum += candidate.offerDetails.offeredSalary;
          recruiterPerformance[recruiterName].salaryCount++;
        }
      }
    });

    // Create recruiter data that matches with actual user records
    const recruiterData = Object.entries(recruiterPerformance).map(([name, data]) => {
      // Find matching user to get additional details
      const user = recruiters.find(recruiter => 
        recruiter.name === name || 
        recruiter.email?.includes(name?.toLowerCase())
      );
      
      return {
        name,
        id: user?._id,
        totalCandidates: data.total,
        hiredCandidates: data.hired,
        conversionRate: data.total > 0 ? ((data.hired / data.total) * 100).toFixed(1) : 0,
        avgTimeToHire: data.timeToHireCount > 0 ? Math.round(data.timeToHireSum / data.timeToHireCount) : 0,
        avgSalary: data.salaryCount > 0 ? Math.round(data.salarySum / data.salaryCount) : 0,
        // Include user details for merging
        ...user
      };
    }).slice().sort((a, b) => b.conversionRate - a.conversionRate);
    
    // ... rest of your metrics calculation (interview performance, pipeline data, etc.)
    // Interview performance
    const interviewStages = {};
    filteredCandidates.forEach(candidate => {
      if (candidate.interviewStages && candidate.interviewStages.length > 0) {
        candidate.interviewStages.forEach(stage => {
          if (!interviewStages[stage.stageName]) {
            interviewStages[stage.stageName] = {
              scheduled: 0,
              completed: 0,
              cancelled: 0,
              avgRating: 0,
              ratingCount: 0,
              passed: 0
            };
          }
          
          if (stage.status === 'Completed') {
            interviewStages[stage.stageName].completed++;
            if (stage.rating) {
              interviewStages[stage.stageName].avgRating += stage.rating;
              interviewStages[stage.stageName].ratingCount++;
            }
            // Check if candidate passed to next stage (simplified logic)
            if (stage.rating >= 3) {
              interviewStages[stage.stageName].passed++;
            }
          } else if (stage.status === 'Scheduled') {
            interviewStages[stage.stageName].scheduled++;
          } else if (stage.status === 'Cancelled') {
            interviewStages[stage.stageName].cancelled++;
          }
        });
      }
    });
    
    // Calculate average ratings and conversion rates
    const interviewData = Object.entries(interviewStages).map(([stage, data]) => ({
      stage,
      scheduled: data.scheduled,
      completed: data.completed,
      cancelled: data.cancelled,
      avgRating: data.ratingCount > 0 ? (data.avgRating / data.ratingCount).toFixed(1) : 0,
      conversionRate: data.completed > 0 ? ((data.passed / data.completed) * 100).toFixed(1) : 0
    }));
    
    // Pipeline data for funnel chart
    const pipelineData = [
      { name: 'Applied', value: totalCandidates, fill: '#4F46E5' },
      { name: 'Screened', value: shortlistedCandidates + pendingCandidates, fill: '#8B5CF6' },
      { name: 'Interviewed', value: interviewScheduled, fill: '#F59E0B' },
      { name: 'Rejected', value: rejectedCandidates, fill: '#ed0707ff' },
      { name: 'Hired', value: hiredCandidates, fill: '#10B981' }
    ];
    
    // Diversity metrics (if available)
    const educationLevels = {};
    filteredCandidates.forEach(candidate => {
      const education = candidate.education || [];
      if (education.length > 0) {
        const highestDegree = education.slice().sort((a, b) => {
          const degreeOrder = { 'PhD': 5, 'Master': 4, 'Bachelor': 3, 'Associate': 2, 'High School': 1 };
          return (degreeOrder[b.degree] || 0) - (degreeOrder[a.degree] || 0);
        })[0].degree;
        
        educationLevels[highestDegree] = (educationLevels[highestDegree] || 0) + 1;
      }
    });
    
    return {
      totalCandidates,
      hiredCandidates,
      rejectedCandidates,
      pendingCandidates,
      shortlistedCandidates,
      interviewScheduled,
      conversionRate,
      avgExperience,
      avgTimeToHire,
      avgSalary,
      mostEffectiveSource,
      recruiterData,
      interviewData,
      pipelineData,
      educationLevels
    };
  }, [filteredCandidates, recruiters]); // Added recruiters dependency

  // Status chart data
  const statusData = useMemo(() => ([
    { name: 'Hired', value: metrics.hiredCandidates, color: '#10B981' },
    { name: 'Rejected', value: metrics.rejectedCandidates, color: '#EF4444' },
    { name: 'Pending', value: metrics.pendingCandidates, color: '#F59E0B' },
    { name: 'Shortlisted', value: metrics.shortlistedCandidates, color: '#8B5CF6' },
    { name: 'Interview Scheduled', value: metrics.interviewScheduled, color: '#06B6D4' },
  ]), [metrics]);

  // Experience distribution
  const experienceData = useMemo(() => {
    const experienceRanges = [
      { range: '0-2 years', count: 0, min: 0, max: 2 },
      { range: '3-5 years', count: 0, min: 3, max: 5 },
      { range: '6-10 years', count: 0, min: 6, max: 10 },
      { range: '10+ years', count: 0, min: 11, max: null },
    ];
    
    filteredCandidates.forEach(candidate => {
      const exp = candidate.experience || 0;
      if (exp <= 2) experienceRanges[0].count++;
      else if (exp <= 5) experienceRanges[1].count++;
      else if (exp <= 10) experienceRanges[2].count++;
      else experienceRanges[3].count++;
    });
    
    return experienceRanges;
  }, [filteredCandidates]);

  // Skills radar chart
  const skillsData = useMemo(() => {
    const skillCounts = {};
    
    filteredCandidates.forEach(candidate => {
      const skills = [...(candidate.keySkills || []), ...(candidate.technicalSkills?.map(s => s.name) || [])];
      skills.forEach(skill => {
        if (skill) skillCounts[skill] = (skillCounts[skill] || 0) + 1;
      });
    });
    
    return Object.entries(skillCounts)
      .slice().sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([skill, count]) => ({
        skill,
        count,
        percentage: Math.round((count / filteredCandidates.length) * 100) || 0
      }));
  }, [filteredCandidates]);

  // Monthly applications
  const monthlyData = useMemo(() => {
    const monthlyCounts = {};
    
    filteredCandidates.forEach(candidate => {
      const appliedDate = new Date(candidate.appliedDate);
      const monthYear = `${appliedDate.getFullYear()}-${appliedDate.getMonth() + 1}`;
      
      if (!monthlyCounts[monthYear]) {
        monthlyCounts[monthYear] = {
          month: appliedDate.toLocaleString('default', { month: 'short' }),
          fullMonth: appliedDate.toLocaleString('default', { month: 'long', year: 'numeric' }),
          year: appliedDate.getFullYear(),
          monthNum: appliedDate.getMonth() + 1,
          applications: 0,
          hires: 0
        };
      }
      
      monthlyCounts[monthYear].applications++;
      if (candidate.status === 'Hired' || candidate.status === 'hired') monthlyCounts[monthYear].hires++;
    });
    
   return Object.values(monthlyCounts).slice().sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.monthNum - b.monthNum;
    });
  }, [filteredCandidates]);

  // Location distribution
  const locationData = useMemo(() => {
    const locationCounts = {};
    
    filteredCandidates.forEach(candidate => {
      const location = candidate.location || 'Unknown';
      locationCounts[location] = (locationCounts[location] || 0) + 1;
    });
    
    return Object.entries(locationCounts).map(([location, count]) => ({
      location,
      count,
      percentage: Math.round((count / filteredCandidates.length) * 100) || 0
    })).slice().sort((a, b) => b.count - a.count)
  }, [filteredCandidates]);

  // Role distribution
  const roleData = useMemo(() => {
    const roleCounts = {};
    
    filteredCandidates.forEach(candidate => {
      const role = candidate.role || 'Unknown';
      roleCounts[role] = (roleCounts[role] || 0) + 1;
    });
    
    return Object.entries(roleCounts).map(([role, count]) => ({
      role,
      count,
      percentage: Math.round((count / filteredCandidates.length) * 100) || 0
    })).slice().sort((a, b) => b.count - a.count)
  }, [filteredCandidates]);

  // Source distribution
  const sourceData = useMemo(() => {
    const sourceCounts = {};
    
    filteredCandidates.forEach(candidate => {
      const source = candidate.source || 'Unknown';
      sourceCounts[source] = (sourceCounts[source] || 0) + 1;
    });
    
    return Object.entries(sourceCounts).map(([source, count]) => ({
      source,
      count,
      percentage: Math.round((count / filteredCandidates.length) * 100) || 0
    })).slice().sort((a, b) => b.count - a.count)
  }, [filteredCandidates]);

  // Salary vs Experience correlation
  const salaryExperienceData = useMemo(() => {
    return filteredCandidates
      .filter(c => (c.status === 'Hired' || c.status === 'hired') && c.offerDetails?.offeredSalary && c.experience)
      .map(candidate => ({
        experience: candidate.experience,
        salary: candidate.offerDetails.offeredSalary / 1000, // Convert to thousands for better scaling
        name: candidate.name,
        role: candidate.role
      }));
  }, [filteredCandidates]);

  // Education distribution
  const educationData = useMemo(() => {
    return Object.entries(metrics.educationLevels).map(([degree, count]) => ({
      degree,
      count,
      percentage: Math.round((count / filteredCandidates.length) * 100) || 0
    })).slice().sort((a, b) => b.count - a.count)
  }, [metrics.educationLevels, filteredCandidates.length]);

  // Interview performance data (from metrics)
  const interviewPerformanceData = metrics.interviewData;

//   // Get recruiters from users
//  const recruiters = useMemo(() => {
//   return users ? users.filter(user => user.role === 'recruiter') : [];
// }, [users]);

  // Export CSV
  const exportData = () => {
    const headers = ['Name', 'Email', 'Status', 'Role', 'Experience', 'Location', 'Applied Date', 'Source', 'Recruiter'];
    const csvData = filteredCandidates.map(candidate => [
      candidate.name,
      candidate.email,
      candidate.status,
      candidate.role,
      candidate.experience,
      candidate.location,
      new Date(candidate.appliedDate).toLocaleDateString(),
      candidate.source,
      candidate.assignedRecruiter
    ]);
    
    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', 'recruitment_analytics.csv');
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Clear all filters
  const clearFilters = () => {
    setDateRange({ start: '', end: '' });
    setStatusFilter('all');
    setRoleFilter('all');
    setLocationFilter('all');
    setExperienceFilter('all');
    setRecruiterFilter('all');
    setSourceFilter('all');
    setEducationFilter('all');
    setSearchTerm('');
  };

  // Handle metric card click to filter data
  const handleMetricClick = (metric) => {
    setSelectedMetric(metric);
    // Apply relevant filter based on metric clicked
    switch(metric) {
      case 'hired':
        setStatusFilter('Hired');
        break;
      case 'rejected':
        setStatusFilter('Rejected');
        break;
      case 'pending':
        setStatusFilter('Pending');
        break;
      case 'shortlisted':
        setStatusFilter('Shortlisted');
        break;
      case 'interview':
        setStatusFilter('Interview Scheduled');
        break;
      default:
        setStatusFilter('all');
    }
    setView('detailed');
  };

  if (loading) {
    return (
      <div className={`min-h-screen transition-colors duration-300 ${
        theme === 'dark' 
          ? 'bg-gradient-to-br from-[#0B0E11] to-[#111418] text-white' 
          : 'bg-gradient-to-br from-slate-50 to-blue-50 text-gray-900'
      } p-6`}>
        <div className="animate-pulse">
          <div className={`h-8 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'} rounded w-1/3 mb-4`}></div>
          <div className={`h-4 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'} rounded w-1/2 mb-8`}></div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
                <div className="flex items-center">
                  <div className={`w-8 h-8 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'} rounded-full`}></div>
                  <div className="ml-4">
                    <div className={`h-4 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'} rounded w-20 mb-2`}></div>
                    <div className={`h-6 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'} rounded w-10`}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className={`p-4 rounded-lg shadow h-80 ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
                <div className={`h-6 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'} rounded w-1/3 mb-4`}></div>
                <div className={`h-64 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'} rounded`}></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Chart styling based on theme
  const chartTextColor = theme === 'dark' ? '#fff' : '#000';
  const chartGridColor = theme === 'dark' ? '#444' : '#e5e5e5';

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gradient-to-br from-[#0B0E11] to-[#111418] text-white' 
        : 'bg-gradient-to-br from-slate-50 to-blue-50 text-gray-900'
    } p-6`}>
      <div className="mb-6">
        <h3  className="font-bold text-3xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent" >Recruitment Analytics Dashboard</h3>
        <p className={theme === 'dark' ? 'text-gray-400 mt-1' : 'text-gray-500 mt-1'}>
          Track and analyze your recruitment pipeline with comprehensive metrics
        </p>
      </div>

      {/* Search and Filters */}
      <div className={`p-4 rounded-lg shadow mb-6 ${
        theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'
      }`}>
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="relative flex-1 min-w-[200px]">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search candidates..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className={`block w-full pl-10 pr-3 py-2 border rounded-md leading-5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                theme === 'dark' 
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
            />
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium ${
                theme === 'dark' 
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <FunnelIcon className="w-4 h-4" />
              Filters
              {isFilterOpen ? <ChevronUpIcon className="w-4 h-4" /> : <ChevronDownIcon className="w-4 h-4" />}
            </button>
            
            <button
              onClick={exportData}
              className="flex items-center gap-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-md text-sm font-medium"
            >
              <ArrowDownTrayIcon className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>
        
        {/* Expanded Filters */}
        {isFilterOpen && (
          <div className={`mt-4 pt-4 border-t grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${
            theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
          }`}>
            <DateRangePicker 
              dateRange={dateRange}
              setDateRange={setDateRange}
              theme={theme}
            />
            
            <FilterDropdown
              label="Status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={['all', ...filterOptions.statuses]}
              theme={theme}
            />
            
            <FilterDropdown
              label="Role"
              value={roleFilter}
              onChange={setRoleFilter}
              options={['all', ...filterOptions.roles]}
              theme={theme}
            />
            
            <FilterDropdown
              label="Location"
              value={locationFilter}
              onChange={setLocationFilter}
              options={['all', ...filterOptions.locations]}
              theme={theme}
            />
            
            <FilterDropdown
              label="Experience"
              value={experienceFilter}
              onChange={setExperienceFilter}
              options={['all', '0-2', '3-5', '6-10', '11+']}
              optionLabels={{
                'all': 'All Experience',
                '0-2': '0-2 years',
                '3-5': '3-5 years',
                '6-10': '6-10 years',
                '11+': '10+ years'
              }}
              theme={theme}
            />
            
            <FilterDropdown
              label="Recruiter"
              value={recruiterFilter}
              onChange={setRecruiterFilter}
              options={['all', ...filterOptions.recruiters]}
              theme={theme}
            />
            
            <FilterDropdown
              label="Source"
              value={sourceFilter}
              onChange={setSourceFilter}
              options={['all', ...filterOptions.sources]}
              theme={theme}
            />
            
            <FilterDropdown
              label="Education"
              value={educationFilter}
              onChange={setEducationFilter}
              options={['all', ...filterOptions.educationLevels]}
              theme={theme}
            />
            
            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className={`px-3 py-2 rounded-md text-sm ${
                  theme === 'dark' 
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Clear All Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* View Toggle */}
      <ViewToggle view={view} setView={setView} theme={theme} />

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          title="Total Candidates"
          value={metrics.totalCandidates}
          icon={<UserGroupIcon className="w-6 h-6" />}
          color="blue"
          theme={theme}
          onClick={() => handleMetricClick('total')}
        />
        
        <MetricCard
          title="Hired"
          value={metrics.hiredCandidates}
          icon={<CheckCircleIcon className="w-6 h-6" />}
          color="green"
          change={metrics.conversionRate > 20 ? 'up' : metrics.conversionRate < 10 ? 'down' : null}
          changeValue={`${metrics.conversionRate}%`}
          theme={theme}
          onClick={() => handleMetricClick('hired')}
        />
        
        <MetricCard
          title="Rejected"
          value={metrics.rejectedCandidates}
          icon={<XCircleIcon className="w-6 h-6" />}
          color="red"
          theme={theme}
          onClick={() => handleMetricClick('rejected')}
        />
        
        <MetricCard
          title="Conversion Rate"
          value={`${metrics.conversionRate}%`}
          icon={<ChartBarIcon className="w-6 h-6" />}
          color="purple"
          change={metrics.conversionRate > 20 ? 'up' : metrics.conversionRate < 10 ? 'down' : null}
          theme={theme}
        />
        
        <MetricCard
          title="Avg. Time to Hire"
          value={`${metrics.avgTimeToHire} days`}
          icon={<ClockIcon className="w-6 h-6" />}
          color="yellow"
          change={metrics.avgTimeToHire < 30 ? 'up' : metrics.avgTimeToHire > 45 ? 'down' : null}
          theme={theme}
        />
        
        <MetricCard
          title="Avg. Offered Salary"
          value={`$${metrics.avgSalary.toLocaleString()}`}
          icon={<CurrencyDollarIcon className="w-6 h-6" />}
          color="indigo"
          theme={theme}
        />
        
        <MetricCard
          title="Avg. Experience"
          value={`${metrics.avgExperience} yrs`}
          icon={<BriefcaseIcon className="w-6 h-6" />}
          color="amber"
          theme={theme}
        />
        
        <MetricCard
          title="Top Source"
          value={metrics.mostEffectiveSource}
          icon={<MapPinIcon className="w-6 h-6" />}
          color="emerald"
          theme={theme}
        />
      </div>

      {view === 'overview' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Status Distribution */}
          <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Application Status Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip theme={theme} />} />
                <Legend 
                  formatter={(value, entry) => (
                    <span style={{ color: theme === 'dark' ? '#fff' : '#000' }}>
                      {value}
                    </span>
                  )} 
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Monthly Applications */}
          <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Monthly Applications & Hires</h3>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                <XAxis 
                  dataKey="month" 
                  stroke={chartTextColor}
                  tick={{ fill: chartTextColor }}
                />
                <YAxis 
                  yAxisId="left" 
                  stroke={chartTextColor}
                  tick={{ fill: chartTextColor }}
                />
                <YAxis 
                  yAxisId="right" 
                  orientation="right" 
                  stroke={chartTextColor}
                  tick={{ fill: chartTextColor }}
                />
                <Tooltip content={<CustomTooltip theme={theme} />} />
                <Legend 
                  formatter={(value, entry) => (
                    <span style={{ color: theme === 'dark' ? '#fff' : '#000' }}>
                      {value}
                    </span>
                  )} 
                />
                <Bar yAxisId="left" dataKey="applications" fill="#4F46E5" name="Applications" />
                <Line yAxisId="right" type="monotone" dataKey="hires" stroke="#10B981" strokeWidth={2} name="Hires" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Experience Distribution */}
          <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Experience Level Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={experienceData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                <XAxis 
                  dataKey="range" 
                  stroke={chartTextColor}
                  tick={{ fill: chartTextColor }}
                />
                <YAxis 
                  stroke={chartTextColor}
                  tick={{ fill: chartTextColor }}
                />
                <Tooltip content={<CustomTooltip theme={theme} />} />
                <Bar dataKey="count" fill="#8B5CF6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Source Distribution */}
          <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Candidate Sources</h3>
            <div className="space-y-3">
              {sourceData.slice(0, 5).map((item, index) => (
                <div key={index}>
                  <div className="flex justify-between mb-1">
                    <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{item.source}</span>
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{item.percentage}% ({item.count})</span>
                  </div>
                  <div className={`w-full rounded-full h-2 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
                    <div
                      className="bg-indigo-500 h-2 rounded-full"
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : view === 'detailed' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Skills Radar Chart */}
          <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>In-Demand Skills Analysis</h3>
            <ResponsiveContainer width="100%" height={400}>
              <RadarChart data={skillsData}>
                <PolarGrid stroke={chartGridColor} />
                <PolarAngleAxis 
                  dataKey="skill" 
                  tick={{ fill: chartTextColor }}
                />
                <PolarRadiusAxis 
                  tick={{ fill: chartTextColor }}
                />
                <Radar
                  name="Skills"
                  dataKey="percentage"
                  stroke="#4F46E5"
                  fill="#4F46E5"
                  fillOpacity={0.6}
                />
                <Tooltip content={<CustomTooltip theme={theme} />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Application Timeline */}
          <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Application Timeline</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorApplications" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                <XAxis 
                  dataKey="month" 
                  stroke={chartTextColor}
                  tick={{ fill: chartTextColor }}
                />
                <YAxis 
                  stroke={chartTextColor}
                  tick={{ fill: chartTextColor }}
                />
                <Tooltip content={<CustomTooltip theme={theme} />} />
                <Area type="monotone" dataKey="applications" stroke="#4F46E5" fill="url(#colorApplications)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Salary vs Experience */}
          <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Salary vs Experience Correlation</h3>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                <XAxis 
                  type="number" 
                  dataKey="experience" 
                  name="Experience" 
                  stroke={chartTextColor}
                  tick={{ fill: chartTextColor }}
                  label={{ value: 'Years of Experience', position: 'insideBottom', offset: -5, fill: chartTextColor }}
                />
                <YAxis 
                  type="number" 
                  dataKey="salary" 
                  name="Salary" 
                  stroke={chartTextColor}
                  tick={{ fill: chartTextColor }}
                  label={{ value: 'Salary (in thousands)', angle: -90, position: 'insideLeft', offset: 10, fill: chartTextColor }}
                />
                <Tooltip content={<CustomTooltip theme={theme} />} cursor={{ strokeDasharray: '3 3' }} />
                <Scatter name="Candidates" data={salaryExperienceData} fill="#8884d8" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          {/* Education Distribution */}
          <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Education Level Distribution</h3>
            <div className="space-y-3">
              {educationData.slice(0, 5).map((item, index) => (
                <div key={index}>
                  <div className="flex justify-between mb-1">
                    <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{item.degree}</span>
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{item.percentage}% ({item.count})</span>
                  </div>
                  <div className={`w-full rounded-full h-2 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Status Flow */}
          <StatusFlow metrics={metrics} theme={theme} />

          {/* Time to Hire Analysis */}
          <TimeToHireAnalysis metrics={metrics} theme={theme} />

          {/* Candidate Quality Score */}
          <CandidateQualityScore filteredCandidates={filteredCandidates} theme={theme} />
        </div>
      // ) : view === 'recruiter' ? (
      //   <div className="grid grid-cols-1 gap-6">
      //     {/* Recruiter Performance */}
      //     <RecruiterPerformance recruiterData={metrics.recruiterData} theme={theme} users={recruiters} />
          
      //     {/* Role Distribution */}
      //     <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
      //       <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Role Distribution</h3>
      //       <div className="space-y-3">
      //         {roleData.slice(0, 5).map((item, index) => (
      //           <div key={index}>
      //             <div className="flex justify-between mb-1">
      //               <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{item.role}</span>
      //               <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{item.percentage}% ({item.count})</span>
      //             </div>
      //             <div className={`w-full rounded-full h-2 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
      //               <div
      //                 className="bg-blue-500 h-2 rounded-full"
      //                 style={{ width: `${item.percentage}%` }}
      //               ></div>
      //             </div>
      //           </div>
      //         ))}
      //       </div>
      //     </div>
      //   </div>
      ) : view === 'pipeline' ? (
        <div className="grid grid-cols-1 gap-6">
          {/* Pipeline Analysis */}
          <PipelineAnalysis pipelineData={metrics.pipelineData} theme={theme} />
          
          {/* Location Distribution */}
          <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Top Locations</h3>
            <div className="space-y-3">
              {locationData.map((item, index) => (
                <div key={index}>
                  <div className="flex justify-between mb-1">
                    <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{item.location}</span>
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{item.percentage}% ({item.count})</span>
                  </div>
                  <div className={`w-full rounded-full h-2 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      // ) : view === 'interviews' ? (
      //   <div className="grid grid-cols-1 gap-6">
      //     {/* Interview Performance */}
      //     <InterviewPerformance interviewData={interviewPerformanceData} theme={theme} />
          
      //     {/* Skills Distribution */}
      //     <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
      //       <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Top Skills</h3>
      //       <div className="space-y-3">
      //         {skillsData.map((item, index) => (
      //           <div key={index}>
      //             <div className="flex justify-between mb-1">
      //               <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{item.skill}</span>
      //               <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{item.percentage}% ({item.count})</span>
      //             </div>
      //             <div className={`w-full rounded-full h-2 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
      //               <div
      //                 className="bg-purple-500 h-2 rounded-full"
      //                 style={{ width: `${item.percentage}%` }}
      //               ></div>
      //             </div>
      //           </div>
      //         ))}
      //       </div>
      //     </div>
      //   </div>
      ) : view === 'sources' ? (
        <div className="grid grid-cols-1 gap-6">
          {/* Source Effectiveness */}
          <SourceEffectiveness sourceData={sourceData} theme={theme} />
          
          {/* Education Distribution */}
          <div className={`p-4 rounded-lg shadow ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Education Level Distribution</h3>
            <div className="space-y-3">
              {educationData.slice(0, 5).map((item, index) => (
                <div key={index}>
                  <div className="flex justify-between mb-1">
                    <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{item.degree}</span>
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{item.percentage}% ({item.count})</span>
                  </div>
                  <div className={`w-full rounded-full h-2 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default RecruitmentAnalytics;