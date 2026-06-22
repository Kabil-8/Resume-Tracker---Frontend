import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import emailjs from 'emailjs-com'; // Add this import
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon,
  PlusIcon,
  CalendarIcon,
  DocumentTextIcon,
  PaperClipIcon,
  ClockIcon,
  UserGroupIcon,
  VideoCameraIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon as ClockSolid,
  ArrowPathIcon,
  ChatBubbleLeftRightIcon,
  BriefcaseIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ExclamationTriangleIcon // Add this import
} from '@heroicons/react/24/outline';

// Import necessary libraries
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

// Import Redux actions
import {
  fetchCandidates,
  fetchCandidate,
  updateCandidateStatusThunk
} from '../store/slices/candidateSlice';

// Import interview actions
import { scheduleInterview, fetchInterviews } from '../store/slices/interviewSlice';

const HRInterviewPage = () => {
  const { theme } = useSelector((state) => state.ui);
  const { candidates, isLoading, error } = useSelector((state) => state.candidates);
  const reduxInterviews = useSelector((state) => state.interviews?.list) || [];

  const dispatch = useDispatch();
  const isDark = theme === 'dark';
  
  // State management
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [showInterviewForm, setShowInterviewForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('shortlisted');
  const [currentView, setCurrentView] = useState('candidates');
  const [showFilters, setShowFilters] = useState(false);
  const [calendarView, setCalendarView] = useState('month');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [interviewTypeFilter, setInterviewTypeFilter] = useState('all');

  // Debounced search to prevent excessive re-renders
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Scroll to top when view changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentView]);

  // Fetch candidates and interviews from backend
  useEffect(() => {
    dispatch(fetchCandidates());
    dispatch(fetchInterviews());
  }, [dispatch]);

  // Filter candidates based on search and status filter
  const filteredCandidates = useCallback(() => {
    return candidates.filter(candidate => {
      const matchesSearch = candidate.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                           candidate.role.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                           (candidate.keySkills && candidate.keySkills.some(skill => 
                             skill.toLowerCase().includes(debouncedSearchTerm.toLowerCase())));
      
      const matchesStatus = filterStatus === 'all' || 
                            candidate.status?.toLowerCase() === filterStatus.toLowerCase();
      
      return matchesSearch && matchesStatus;
    });
  }, [candidates, debouncedSearchTerm, filterStatus]);

  // Filter interviews based on search and type filter
  const filteredInterviews = useCallback(() => {
    return reduxInterviews.filter(interview => {
      const candidate = typeof interview.candidate === "object" 
        ? interview.candidate 
        : candidates.find(c => c._id === interview.candidate);

      if (!candidate) return false;

      const matchesSearch = candidate.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                           candidate.role.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
      
      const matchesType = interviewTypeFilter === 'all' || 
                          interview.interviewType === interviewTypeFilter;

      return matchesSearch && matchesType;
    });
  }, [reduxInterviews, candidates, debouncedSearchTerm, interviewTypeFilter]);

  // Get today's interviews
  const todaysInterviews = useCallback(() => {
    return reduxInterviews.filter(interview => {
      const interviewDate = new Date(interview.date);
      const today = new Date();
      return interviewDate.toDateString() === today.toDateString();
    });
  }, [reduxInterviews]);

  // Get upcoming interviews
  const upcomingInterviews = useCallback(() => {
    return reduxInterviews.filter(interview => {
      const interviewDate = new Date(interview.date);
      const today = new Date();
      return interviewDate > today && interviewDate.toDateString() !== today.toDateString();
    });
  }, [reduxInterviews]);

  // Get interviews for a specific date
  const interviewsForSelectedDate = useCallback(() => {
    return reduxInterviews.filter(interview => {
      const interviewDate = new Date(interview.date);
      return interviewDate.toDateString() === selectedDate.toDateString();
    });
  }, [reduxInterviews, selectedDate]);

  // Helper function to map backend status to frontend status
  const mapStatus = (status) => {
    const statusMap = {
      'pending': 'pending',
      'shortlisted': 'scheduled',
      'interview scheduled': 'scheduled',
      'rejected': 'rejected',
      'hired': 'hired',
      'scheduled': 'scheduled',
      'completed': 'completed',
      'cancelled': 'rejected'
    };
    return statusMap[status.toLowerCase()] || 'pending';
  };

  // Helper function to get candidate experience
  const getExperience = (candidate) => {
    return candidate.experience || 0;
  };

  // Helper function to get candidate skills
  const getSkills = (candidate) => {
    return [...(candidate.keySkills || []), ...(candidate.otherSkills || [])];
  };

  // Interview type mapping
  const interviewTypeMap = {
    hr: { label: 'HR Interview', color: isDark ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-100 text-blue-800', icon: UserGroupIcon },
    technical: { label: 'Technical', color: isDark ? 'bg-purple-900/30 text-purple-300' : 'bg-purple-100 text-purple-800', icon: BriefcaseIcon },
    managerial: { label: 'Managerial', color: isDark ? 'bg-yellow-900/30 text-yellow-300' : 'bg-yellow-100 text-yellow-800', icon: UserGroupIcon },
    cultural: { label: 'Cultural Fit', color: isDark ? 'bg-green-900/30 text-green-300' : 'bg-green-100 text-green-800', icon: ChatBubbleLeftRightIcon },
    final: { label: 'Final Round', color: isDark ? 'bg-indigo-900/30 text-indigo-300' : 'bg-indigo-100 text-indigo-800', icon: CheckCircleIcon }
  };

  // Animation variants
  // const fadeIn = {
  //   hidden: { opacity: 0 },
  //   visible: { opacity: 1, transition: { duration: 0.3 } }
  // };

  // const slideUp = {
  //   hidden: { opacity: 0, y: 20 },
  //   visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } }
  // };

  // const scaleIn = {
  //   hidden: { opacity: 0, scale: 0.95 },
  //   visible: { opacity: 1, scale: 1, transition: { duration: 0.3, ease: "easeOut" } }
  // };

  // Navigation Tabs Component
  const NavigationTabs = () => (
    <motion.div 
      // variants={fadeIn}
      initial="hidden"
      animate="visible"
      className={`border-b ${isDark ? 'border-gray-700' : 'border-gray-200'} mb-8`}
    >
      <nav className="flex space-x-8">
        {[
          { id: 'candidates', label: 'Candidates', icon: UserGroupIcon },
          { id: 'interviews', label: 'Interviews', icon: VideoCameraIcon },
          { id: 'calendar', label: 'Calendar', icon: CalendarIcon }
        ].map(({ id, label, icon: Icon }) => (
          <motion.button
            key={id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setCurrentView(id)}
            className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-all ${
              currentView === id
                ? isDark 
                  ? 'border-cyan-400 text-cyan-400' 
                  : 'border-blue-500 text-blue-600'
                : isDark
                  ? 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Icon className="w-5 h-5" />
            {label}
          </motion.button>
        ))}
      </nav>
    </motion.div>
  );

  // Search and Filter Component
  const SearchFilter = () => (
    <motion.div 
      // variants={slideUp}
      initial="hidden"
      animate="visible"
      className="flex flex-col md:flex-row gap-4 mb-8"
    >
      <div className={`relative flex-1 rounded-xl overflow-hidden ${isDark ? 'bg-gray-800/50 backdrop-blur-sm' : 'bg-white shadow-sm'} border ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <MagnifyingGlassIcon className={`h-5 w-5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
        </div>
        <input
          type="text"
          placeholder={
            currentView === 'candidates' 
              ? "Search candidates..." 
              : currentView === 'interviews'
              ? "Search interviews..."
              : "Search..."
          }
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={`block w-full pl-12 pr-4 py-3 border-0 rounded-xl focus:ring-2 focus:outline-none transition-all text-sm ${
            isDark 
              ? 'bg-transparent text-white placeholder-gray-400 focus:ring-cyan-500' 
              : 'bg-white text-gray-900 placeholder-gray-500 focus:ring-blue-500'
          }`}
        />
      </div>
      
      <div className="flex gap-2">
        {currentView === 'candidates' ? (
          <motion.select
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className={`px-4 py-3 rounded-xl text-sm focus:ring-2 focus:outline-none transition-all ${
              isDark
                ? 'bg-gray-800/50 backdrop-blur-sm border-gray-700 text-gray-300 focus:ring-cyan-500'
                : 'bg-white border-gray-300 text-gray-700 focus:ring-blue-500 shadow-sm'
            } border`}
          >
            <option value="all">All Status</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="interview scheduled">Interview Scheduled</option>
          </motion.select>
        ) : (
          <motion.select
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            value={interviewTypeFilter}
            onChange={(e) => setInterviewTypeFilter(e.target.value)}
            className={`px-4 py-3 rounded-xl text-sm focus:ring-2 focus:outline-none transition-all ${
              isDark
                ? 'bg-gray-800/50 backdrop-blur-sm border-gray-700 text-gray-300 focus:ring-cyan-500'
                : 'bg-white border-gray-300 text-gray-700 focus:ring-blue-500 shadow-sm'
            } border`}
          >
            <option value="all">All Types</option>
            <option value="hr">HR Interview</option>
            <option value="technical">Technical</option>
            <option value="managerial">Managerial</option>
            <option value="cultural">Cultural Fit</option>
            <option value="final">Final Round</option>
          </motion.select>
        )}

        {/* <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowFilters(!showFilters)}
          className={`p-3 rounded-xl border transition-all ${
            isDark
              ? 'bg-gray-800/50 backdrop-blur-sm border-gray-700 text-gray-300 hover:bg-gray-700/50'
              : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-100 shadow-sm'
          } ${showFilters ? (isDark ? 'ring-2 ring-cyan-500' : 'ring-2 ring-blue-500') : ''}`}
        >
          <FunnelIcon className="w-5 h-5" />
        </motion.button> */}
      </div>
    </motion.div>
  );

  // Status Badge Component
  const StatusBadge = ({ status }) => {
    const normalizedStatus = status.toLowerCase();
    const statusConfig = {
      pending: { 
        color: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-400 dark:border-indigo-500/40',
        icon: ClockSolid
      },
      applied: { 
        color: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-400 dark:border-indigo-500/40',
        icon: ClockSolid
      },
      scheduled: { 
        color: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-500/20 dark:text-purple-400 dark:border-purple-500/40',
        icon: CalendarIcon
      },
      shortlisted: { 
        color: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-500/20 dark:text-green-400 dark:border-green-500/40',
        icon: CheckCircleIcon
      },
      rejected: { 
        color:'bg-red-100 text-red-800 border-red-200 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/40',
        icon: XCircleIcon
      },
      withdrawn: { 
        color:'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-500/20 dark:text-orange-400 dark:border-orange-500/40',
        icon: XCircleIcon
      },
      hired: { 
        color: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-500/40',
        icon: CheckCircleIcon
      }
    };

    const config = statusConfig[normalizedStatus] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <motion.span 
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.2 }}
        className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-1 ${config.color}`}
      >
        <Icon className="w-4 h-4" />
        {status}
      </motion.span>
    );
  };

  // Interview Type Badge Component
  const InterviewTypeBadge = ({ type }) => {
    const config = interviewTypeMap[type] || interviewTypeMap.hr;
    const Icon = config.icon;

    return (
      <motion.span 
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.2 }}
        className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${config.color}`}
      >
        <Icon className="w-4 h-4" />
        {config.label}
      </motion.span>
    );
  };

  // Candidate Card Component
  const CandidateCard = ({ candidate }) => {
    return (
      <motion.div
        // variants={scaleIn}
        initial="hidden"
        animate="visible"
        whileHover={{ y: -5 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={`rounded-2xl p-6 transition-all cursor-pointer backdrop-blur-sm ${
          isDark 
            ? 'bg-gray-800/40 border border-gray-700/50 hover:border-cyan-500/30 hover:shadow-cyan-500/10' 
            : 'bg-white border border-gray-200/80 shadow-sm hover:shadow-md hover:border-blue-200'
        }`}
        onClick={() => setSelectedCandidate(candidate)}
      >
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <motion.div 
              whileHover={{ rotate: 5, scale: 1.05 }}
              transition={{ duration: 0.2 }}
              className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-lg"
            >
              {candidate.name.charAt(0)}
            </motion.div>
            <div>
              <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{candidate.name}</h3>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{candidate.role}</p>
            </div>
          </div>
          <StatusBadge status={candidate.status} />
        </div>
        
        <div className="space-y-2 mb-4">
          <p className={`text-sm flex items-center gap-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            📧 {candidate.email}
          </p>
          {candidate.phone && (
            <p className={`text-sm flex items-center gap-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              📞 {candidate.phone}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between mb-3">
          <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            {getExperience(candidate)} years experience
          </div>
          <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            {candidate.location}
          </div>
        </div>

        <div className="flex flex-wrap gap-1 mb-4">
          {getSkills(candidate).slice(0, 3).map((skill, index) => (
            <motion.span
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1, duration: 0.2 }}
              className={`px-2 py-1 rounded-full text-xs ${
                isDark
                  ? 'bg-gray-700/50 text-gray-300'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {skill}
            </motion.span>
          ))}
          {getSkills(candidate).length > 3 && (
            <span className={`px-2 py-1 rounded-full text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              +{getSkills(candidate).length - 3} more
            </span>
          )}
        </div>

        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-xl text-sm font-medium hover:from-blue-600 hover:to-indigo-700 transition-all shadow-md"
          >
            View Details
          </motion.button>
          {candidate.resume && (
            <motion.button 
              whileHover={{ scale: 1.05, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className={`p-2 rounded-xl border ${
                isDark 
                  ? 'bg-gray-700/30 border-gray-600 text-gray-300 hover:bg-gray-600/50' 
                  : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200'
              } shadow-sm`}
              onClick={(e) => {
                e.stopPropagation();
                window.open(candidate.resume, '_blank');
              }}
            >
              <PaperClipIcon className="w-4 h-4" />
            </motion.button>
          )}
        </div>
      </motion.div>
    );
  };

  // Interview Card Component
  const InterviewCard = ({ interview }) => {
    const interviewDate = new Date(interview.date);
    
    // Get candidate data - handle both populated candidate objects and candidate IDs
    const candidate = interview.candidate && typeof interview.candidate === 'object' 
      ? interview.candidate 
      : candidates.find(c => c._id === interview.candidate);
    
    if (!candidate) {
      console.log("Candidate not found for interview:", interview);
      return null;
    }

    return (
      <motion.div
        // variants={scaleIn}
        initial="hidden"
        animate="visible"
        whileHover={{ y: -5 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={`rounded-2xl p-6 transition-all cursor-pointer backdrop-blur-sm ${
          isDark 
            ? 'bg-gray-800/40 border border-gray-700/50 hover:border-cyan-500/30' 
            : 'bg-white border border-gray-200/80 shadow-sm hover:shadow-md hover:border-blue-200'
        }`}
        onClick={() => setSelectedInterview(interview)}
      >
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {candidate.name}
            </h3>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              {candidate.role}
            </p>
          </div>
          <StatusBadge status={interview.status} />
        </div>

        <div className="flex items-center gap-2 mb-3">
          <InterviewTypeBadge type={interview.interviewType} />
        </div>

        <div className="space-y-2 mb-4">
          <div className={`flex items-center gap-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            <CalendarIcon className="w-4 h-4" />
            {interviewDate.toLocaleDateString()} at {interviewDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className={`flex items-center gap-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            <UserGroupIcon className="w-4 h-4" />
            Interview Mode: {interview.mode}
          </div>
          <div className={`flex items-center gap-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            <VideoCameraIcon className="w-4 h-4" />
            Interviewer: {interview.interviewer}
          </div>
        </div>

        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-xl text-sm font-medium hover:from-blue-600 hover:to-indigo-700 transition-all shadow-md"
            onClick={(e) => {
              e.stopPropagation(); // Prevent triggering the parent onClick
              setSelectedInterview(interview);
            }}
          >
            View Details
          </motion.button>
        </div>
      </motion.div>
    );
  };

  // Dashboard Stats Component
  const DashboardStats = () => {
    const totalCandidates = candidates.length;
    const shortlistedCandidates = candidates.filter(c => c.status.toLowerCase() === 'shortlisted').length;
    const interviewScheduled = candidates.filter(c => c.status.toLowerCase() === 'interview scheduled').length;
    const hiredCandidates = candidates.filter(c => c.status.toLowerCase() === 'hired').length;

    const stats = [
      {
        label: 'Total Candidates',
        value: totalCandidates,
        change: '+12%',
        trend: 'up',
        icon: UserGroupIcon,
        color: isDark ? 'from-cyan-500 to-blue-600' : 'from-blue-500 to-indigo-600'
      },
      {
        label: 'Shortlisted',
        value: shortlistedCandidates,
        change: '+5%',
        trend: 'up',
        icon: CheckCircleIcon,
        color: isDark ? 'from-emerald-500 to-green-600' : 'from-emerald-500 to-green-600'
      },
      {
        label: 'Interviews Scheduled',
        value: interviewScheduled,
        change: '+8%',
        trend: 'up',
        icon: CalendarIcon,
        color: isDark ? 'from-purple-500 to-indigo-600' : 'from-purple-500 to-indigo-600'
      },
      {
        label: 'Hired Candidates',
        value: hiredCandidates,
        change: '+3%',
        trend: 'up',
        icon: CheckCircleIcon,
        color: isDark ? 'from-amber-500 to-orange-600' : 'from-amber-500 to-orange-600'
      }
    ];

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          const TrendIcon = stat.trend === 'up' ? ArrowTrendingUpIcon : ArrowTrendingDownIcon;
          return (
            <motion.div
              key={index}
              // variants={slideUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: index * 0.1 }}
              className={`rounded-2xl p-6 backdrop-blur-sm border ${
                isDark 
                  ? 'bg-gray-800/40 border-gray-700/50' 
                  : 'bg-white border-gray-200/80 shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {stat.label}
                  </p>
                  <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {stat.value}
                  </p>
                </div>
                <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.color} text-white shadow-md`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
              <p className={`text-sm flex items-center gap-1 ${
                stat.trend === 'up' 
                  ? isDark ? 'text-emerald-400' : 'text-emerald-600'
                  : isDark ? 'text-red-400' : 'text-red-600'
              }`}>
                <TrendIcon className="w-4 h-4" />
                <span>{stat.change}</span>
                <span className={isDark ? 'text-gray-500' : 'text-gray-600'}>from last week</span>
              </p>
            </motion.div>
          );
        })}
      </div>
    );
  };

  // Interview Schedule Form Component
// Interview Schedule Form Component
const InterviewScheduleForm = () => {
  const { user } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState({
    candidate: selectedCandidate?._id || '',
    interviewer: user?.name || '', // Pre-fill with current user's name
    date: '', // This needs to be populated
    mode: 'online',
    interviewType: 'hr',
    meetingLink: '',
    additionalNotes: ''
  });
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailConfig, setEmailConfig] = useState({
    isConfigured: false,
    missingVars: []
  });

  // Check EmailJS configuration with better debugging
  useEffect(() => {
    const checkEmailConfig = () => {
      const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
      const templateId = import.meta.env.VITE_EMAILJS_INTERVIEW_TEMPLATE_ID;
      const userId = import.meta.env.VITE_EMAILJS_USER_ID;

      console.log('🔧 EmailJS Configuration Check:', {
        serviceId,
        templateId,
        userId,
        allEnvVars: Object.keys(import.meta.env).filter(key => key.includes('EMAILJS'))
      });

      const missing = [];
      if (!serviceId) missing.push('VITE_EMAILJS_SERVICE_ID');
      if (!templateId) missing.push('VITE_EMAILJS_INTERVIEW_TEMPLATE_ID');
      if (!userId) missing.push('VITE_EMAILJS_USER_ID');

      setEmailConfig({
        isConfigured: missing.length === 0,
        missingVars: missing,
        serviceId,
        templateId,
        userId
      });
    };

    checkEmailConfig();
  }, []);

  // Generate a default meeting link based on mode
  useEffect(() => {
    if (formData.mode === 'online' && !formData.meetingLink) {
      const defaultLinks = {
        'online': 'https://meet.google.com/new',
        'offline': 'Office Meeting Room A'
      };
      setFormData(prev => ({
        ...prev,
        meetingLink: defaultLinks[formData.mode]
      }));
    }
  }, [formData.mode]);

  // Validate form before submission
  const validateForm = () => {
    if (!formData.candidate) {
      alert('Please select a candidate');
      return false;
    }
    if (!formData.interviewer) {
      alert('Please enter interviewer name');
      return false;
    }
    if (!formData.date) {
      alert('Please select interview date and time');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form before submission
    if (!validateForm()) {
      return;
    }

    try {
      console.log("Sending interview data:", formData);
      
      // Schedule the interview
      const result = await dispatch(scheduleInterview(formData));
      
      if (result.error) {
        console.error("Interview scheduling error:", result.error);
        throw new Error(result.error.message || "Failed to schedule interview");
      }
      
      // Send email notification to candidate
      if (emailConfig.isConfigured) {
        await sendInterviewEmail();
      } else {
        console.warn('EmailJS not configured - skipping email notification');
      }
      
      // Update candidate status
      await dispatch(updateCandidateStatusThunk({
        id: formData.candidate,
        status: 'Interview Scheduled'
      }));
      
      alert('Interview scheduled successfully!' + (emailConfig.isConfigured ? ' Email sent to candidate.' : ''));
      setShowInterviewForm(false);
      
      // Refresh data
      dispatch(fetchCandidates());
      dispatch(fetchInterviews());
    } catch (error) {
      console.error("Interview scheduling error:", error);
      alert('Error scheduling interview: ' + error.message);
    }
  };

  const sendInterviewEmail = async () => {
    if (!emailConfig.isConfigured) {
      console.warn('EmailJS not configured');
      return;
    }

    setIsSendingEmail(true);
    
    try {
      // Get candidate details
      const candidate = candidates.find(c => c._id === formData.candidate);
      if (!candidate) {
        throw new Error('Candidate not found');
      }

      // Format date for email
      const interviewDate = new Date(formData.date);
      const formattedDate = interviewDate.toLocaleDateString();
      const formattedTime = interviewDate.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });

      // Prepare template parameters
      const templateParams = {
        to_email: candidate.email,
        to_name: candidate.name,
        candidate_name: candidate.name,
        candidate_position: candidate.role,
        interview_date: formattedDate,
        interview_time: formattedTime,
        interview_type: formData.interviewType,
        interview_mode: formData.mode,
        meeting_link: formData.meetingLink,
        interviewer_name: formData.interviewer,
        additional_notes: formData.additionalNotes || '',
        company_name: "Your Company",
        hr_name: user?.name || 'HR Team',
        hr_email: user?.email || 'hr@company.com',
        reply_to: user?.email || 'hr@company.com'
      };
      
      console.log('📧 Sending email with params:', templateParams);
      
      // Send email using EmailJS
      const response = await emailjs.send(
        emailConfig.serviceId,
        emailConfig.templateId,
        templateParams,
        emailConfig.userId
      );
      
      console.log('✅ Email sent successfully:', response);
      return response;
      
    } catch (error) {
      console.error('❌ Failed to send email:', error);
      if (error.text) {
        console.error('EmailJS error details:', error.text);
      }
      // Don't throw error here - interview is scheduled even if email fails
      console.warn('Interview scheduled but email failed to send');
    } finally {
      setIsSendingEmail(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setShowInterviewForm(false);
        }
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className={`rounded-2xl p-6 w-full max-w-md backdrop-blur-lg ${
          isDark ? 'bg-gray-800/80 border border-gray-700/50' : 'bg-white/95 border border-gray-200/80 shadow-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Schedule Interview
          </h3>
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            transition={{ duration: 0.2 }}
            onClick={() => setShowInterviewForm(false)}
            className={`p-1 rounded-lg transition-colors ${
              isDark ? 'hover:bg-gray-700/50 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
            }`}
          >
            <XMarkIcon className="w-5 h-5" />
          </motion.button>
        </div>
        
        {/* Enhanced Email Configuration Warning */}
        {!emailConfig.isConfigured && (
          <div className={`mb-4 p-3 rounded-lg ${isDark ? 'bg-yellow-900/30 text-yellow-200' : 'bg-yellow-100 text-yellow-800'} border ${isDark ? 'border-yellow-700' : 'border-yellow-300'}`}>
            <div className="flex items-start gap-2">
              <ExclamationTriangleIcon className="w-5 h-5 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium">Email service not configured</p>
                <p className="text-sm mt-1">Candidates will not receive email notifications.</p>
                {emailConfig.missingVars.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs font-medium">Missing environment variables:</p>
                    <ul className="text-xs list-disc list-inside mt-1">
                      {emailConfig.missingVars.map((variable) => (
                        <li key={variable}>{variable}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Candidate Selection */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Candidate *
            </label>
            <select
              required
              value={formData.candidate}
              onChange={(e) => setFormData({...formData, candidate: e.target.value})}
              className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:outline-none transition-all ${
                isDark
                  ? 'bg-gray-700/30 border-gray-600 text-white focus:ring-cyan-500 focus:border-cyan-500'
                  : 'bg-white border-gray-300 text-gray-900 focus:ring-blue-500 focus:border-blue-500'
              }`}
            >
              <option value="">Select a candidate</option>
              {candidates
                .filter(candidate => 
                  candidate.status.toLowerCase() === 'shortlisted'
                )
                .map(candidate => (
                  <option key={candidate._id} value={candidate._id}>
                    {candidate.name} - {candidate.role}
                  </option>
                ))
              }
            </select>
          </div>

          {/* Interviewer Field */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Interviewer Name *
            </label>
            <input
              type="text"
              required
              value={formData.interviewer}
              onChange={(e) => setFormData({...formData, interviewer: e.target.value})}
              className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:outline-none transition-all ${
                isDark
                  ? 'bg-gray-700/30 border-gray-600 text-white focus:ring-cyan-500 focus:border-cyan-500'
                  : 'bg-white border-gray-300 text-gray-900 focus:ring-blue-500 focus:border-blue-500'
              }`}
              placeholder="Enter interviewer name"
            />
          </div>

          {/* Date and Time Field */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Interview Date & Time *
            </label>
            <input
              type="datetime-local"
              required
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
              className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:outline-none transition-all ${
                isDark
                  ? 'bg-gray-700/30 border-gray-600 text-white focus:ring-cyan-500 focus:border-cyan-500'
                  : 'bg-white border-gray-300 text-gray-900 focus:ring-blue-500 focus:border-blue-500'
              }`}
              min={new Date().toISOString().slice(0, 16)}
            />
          </div>

          {/* Interview Mode */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Interview Mode
            </label>
            <select
              value={formData.mode}
              onChange={(e) => setFormData({...formData, mode: e.target.value})}
              className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:outline-none transition-all ${
                isDark
                  ? 'bg-gray-700/30 border-gray-600 text-white focus:ring-cyan-500 focus:border-cyan-500'
                  : 'bg-white border-gray-300 text-gray-900 focus:ring-blue-500 focus:border-blue-500'
              }`}
            >
              <option value="online">Online</option>
              <option value="offline">Offline</option>
            </select>
          </div>

          {/* Meeting Link (conditional) */}
          {formData.mode === 'online' && (
            <div>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Meeting Link
              </label>
              <input
                type="url"
                value={formData.meetingLink}
                onChange={(e) => setFormData({...formData, meetingLink: e.target.value})}
                className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:outline-none transition-all ${
                  isDark
                    ? 'bg-gray-700/30 border-gray-600 text-white focus:ring-cyan-500 focus:border-cyan-500'
                    : 'bg-white border-gray-300 text-gray-900 focus:ring-blue-500 focus:border-blue-500'
                }`}
                placeholder="https://meet.google.com/xxx-xxxx-xxx"
              />
            </div>
          )}

          {/* Interview Type */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Interview Type
            </label>
            <select
              value={formData.interviewType}
              onChange={(e) => setFormData({...formData, interviewType: e.target.value})}
              className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:outline-none transition-all ${
                isDark
                  ? 'bg-gray-700/30 border-gray-600 text-white focus:ring-cyan-500 focus:border-cyan-500'
                  : 'bg-white border-gray-300 text-gray-900 focus:ring-blue-500 focus:border-blue-500'
              }`}
            >
              <option value="hr">HR Interview</option>
              <option value="technical">Technical</option>
              <option value="managerial">Managerial</option>
              <option value="cultural">Cultural Fit</option>
              <option value="final">Final Round</option>
            </select>
          </div>

          {/* Additional Notes */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Additional Notes
            </label>
            <textarea
              value={formData.additionalNotes}
              onChange={(e) => setFormData({...formData, additionalNotes: e.target.value})}
              rows={3}
              className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:outline-none transition-all ${
                isDark
                  ? 'bg-gray-700/30 border-gray-600 text-white focus:ring-cyan-500 focus:border-cyan-500'
                  : 'bg-white border-gray-300 text-gray-900 focus:ring-blue-500 focus:border-blue-500'
              }`}
              placeholder="Any additional notes for the interview..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.2 }}
              type="submit"
              disabled={isSendingEmail}
              className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 px-4 rounded-xl font-medium hover:from-blue-600 hover:to-indigo-700 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSendingEmail ? (
                <div className="flex items-center justify-center gap-2">
                  <ArrowPathIcon className="w-4 h-4 animate-spin" />
                  Scheduling...
                </div>
              ) : (
                'Schedule Interview'
              )}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.2 }}
              type="button"
              onClick={() => setShowInterviewForm(false)}
              className={`flex-1 py-3 px-4 rounded-xl font-medium border transition-all ${
                isDark
                  ? 'bg-gray-700/30 border-gray-600 text-gray-300 hover:bg-gray-600/50'
                  : 'bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Cancel
            </motion.button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

  // Candidate Detail Modal Component
  const CandidateDetailModal = () => {
    if (!selectedCandidate) return null;

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4"
        onClick={() => setSelectedCandidate(null)}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className={`rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto backdrop-blur-lg ${
            isDark ? 'bg-gray-800/80 border border-gray-700/50' : 'bg-white/95 border border-gray-200/80 shadow-2xl'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {selectedCandidate.name}
              </h2>
              <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                {selectedCandidate.role}
              </p>
            </div>
            <div className="flex gap-2">
              <StatusBadge status={selectedCandidate.status} />
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.2 }}
                onClick={() => setSelectedCandidate(null)}
                className={`p-1 rounded-lg transition-colors ${
                  isDark ? 'hover:bg-gray-700/50 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
                }`}
              >
                <XMarkIcon className="w-5 h-5" />
              </motion.button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Contact Information
              </h3>
              <div className={`space-y-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <p>📧 {selectedCandidate.email}</p>
                {selectedCandidate.phone && <p>📞 {selectedCandidate.phone}</p>}
                {selectedCandidate.location && <p>📍 {selectedCandidate.location}</p>}
              </div>
            </div>

            <div>
              <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Professional Details
              </h3>
              <div className={`space-y-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <p>Experience: {getExperience(selectedCandidate)} years</p>
                {selectedCandidate.currentCompany && (
                  <p>Current Company: {selectedCandidate.currentCompany}</p>
                )}
                {selectedCandidate.noticePeriod && (
                  <p>Notice Period: {selectedCandidate.noticePeriod}</p>
                )}
                {selectedCandidate.education && (
                  <p>
                    Education: {selectedCandidate.education.degree} from {selectedCandidate.education.institution}
                    {selectedCandidate.education.passingYear && ` (${selectedCandidate.education.passingYear})`}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {getSkills(selectedCandidate).map((skill, index) => (
                <motion.span
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05, duration: 0.2 }}
                  className={`px-3 py-1 rounded-full text-sm ${
                    isDark
                      ? 'bg-gray-700/50 text-gray-300'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {skill}
                </motion.span>
              ))}
            </div>
          </div>

          {selectedCandidate.resume && (
            <div className="mb-6">
              <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Resume
              </h3>
              <motion.a
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2 }}
                href={selectedCandidate.resume}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl ${
                  isDark
                    ? 'bg-gray-700/30 text-gray-300 hover:bg-gray-600/50'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <DocumentTextIcon className="w-5 h-5" />
                View Resume
              </motion.a>
            </div>
          )}

          <div className="flex gap-3">
            {selectedCandidate.status === 'Shortlisted' && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2 }}
                onClick={() => {
                  setSelectedCandidate(null);
                  setShowInterviewForm(true);
                }}
                className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-xl font-medium hover:from-blue-600 hover:to-indigo-700 transition-all shadow-md"
              >
                Schedule Interview
              </motion.button>
            )}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSelectedCandidate(null)}
              className={`py-2 px-4 rounded-xl font-medium border transition-all ${
                isDark
                  ? 'bg-gray-700/30 border-gray-600 text-gray-300 hover:bg-gray-600/50'
                  : 'bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Close
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    );
  };

  // Interview Detail Modal Component
  const InterviewDetailModal = () => {
    if (!selectedInterview) return null;

    const interviewDate = new Date(selectedInterview.date);
    
    // Get candidate data - handle both populated candidate objects and candidate IDs
    const candidate = selectedInterview.candidate && typeof selectedInterview.candidate === 'object' 
      ? selectedInterview.candidate 
      : candidates.find(c => c._id === selectedInterview.candidate);
    
    if (!candidate) {
      console.log("Candidate not found for selected interview:", selectedInterview);
      return null;
    }

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4"
        onClick={() => setSelectedInterview(null)}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className={`rounded-2xl p-6 w-full max-w-2xl backdrop-blur-lg ${
            isDark ? 'bg-gray-800/80 border border-gray-700/50' : 'bg-white/95 border border-gray-200/80 shadow-2xl'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {candidate.name}
              </h2>
              <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                {candidate.role}
              </p>
            </div>
            <div className="flex gap-2">
              <StatusBadge status={selectedInterview.status} />
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.2 }}
                onClick={() => setSelectedInterview(null)}
                className={`p-1 rounded-lg transition-colors ${
                  isDark ? 'hover:bg-gray-700/50 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
                }`}
              >
                <XMarkIcon className="w-5 h-5" />
              </motion.button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Interview Details
              </h3>
              <div className={`space-y-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <p className="flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5" />
                  {interviewDate.toLocaleDateString()} at {interviewDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                <p className="flex items-center gap-2">
                  <DocumentTextIcon className="w-5 h-5" />
                  Mode: {selectedInterview.mode}
                </p>
                <p className="flex items-center gap-2">
                  <UserGroupIcon className="w-5 h-5" />
                  Interviewer ID: {selectedInterview.interviewer}
                </p>
                <p className="flex items-center gap-2">
                  <ClockIcon className="w-5 h-5" />
                  Status: {selectedInterview.status}
                </p>
                <p className="flex items-center gap-2">
                  <BriefcaseIcon className="w-5 h-5" />
                  Type: {interviewTypeMap[selectedInterview.interviewType]?.label || 'HR Interview'}
                </p>
              </div>
            </div>

            <div>
              <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Candidate Details
              </h3>
              <div className={`space-y-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <p>Email: {candidate.email}</p>
                {candidate.phone && <p>Phone: {candidate.phone}</p>}
                {candidate.location && <p>Location: {candidate.location}</p>}
                <p>Status: {candidate.status}</p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSelectedInterview(null)}
              className={`py-2 px-4 rounded-xl font-medium border transition-all ${
                isDark
                  ? 'bg-gray-700/30 border-gray-600 text-gray-300 hover:bg-gray-600/50'
                  : 'bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Close
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    );
  };

  // Calendar View Component
  const CalendarView = () => {
    const getInterviewsForDate = (date) => {
      return reduxInterviews.filter(interview => {
        const interviewDate = new Date(interview.date);
        return interviewDate.toDateString() === date.toDateString();
      }).length;
    };

    const tileContent = ({ date, view }) => {
      if (view === 'month') {
        const count = getInterviewsForDate(date);
        if (count > 0) {
          return (
            <div className={`text-xs font-medium ${
              date.toDateString() === new Date().toDateString()
                ? 'text-white'
                : isDark
                  ? 'text-cyan-400'
                  : 'text-blue-600'
            }`}>
              {count} interview{count > 1 ? 's' : ''}
            </div>
          );
        }
      }
      return null;
    };

    return (
      <motion.div 
        // variants={fadeIn}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        <div className="flex justify-between items-center">
          <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Interview Calendar
          </h2>
          <div className="flex gap-2">
            <motion.select
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              value={calendarView}
              onChange={(e) => setCalendarView(e.target.value)}
              className={`px-4 py-2 rounded-xl text-sm focus:ring-2 focus:outline-none transition-all ${
                isDark
                  ? 'bg-gray-800/50 backdrop-blur-sm border-gray-700 text-gray-300 focus:ring-cyan-500'
                  : 'bg-white border-gray-300 text-gray-700 focus:ring-blue-500 shadow-sm'
              } border`}
            >
              <option value="month">Month</option>
              <option value="week">Week</option>
              <option value="day">Day</option>
            </motion.select>
          </div>
        </div>

        <div className={`rounded-2xl p-6 backdrop-blur-sm ${
          isDark ? 'bg-gray-800/40 border border-gray-700/50' : 'bg-white border border-gray-200/80 shadow-sm'
        }`}>
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            tileContent={tileContent}
            className={`w-full border-0 rounded-xl ${isDark ? 'bg-transparent text-white' : 'bg-white'}`}
          />
        </div>

        <div className="mt-6">
          <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Interviews on {selectedDate.toDateString()}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {interviewsForSelectedDate().length > 0 ? (
              interviewsForSelectedDate().map(interview => (
                <InterviewCard key={interview._id} interview={interview} />
              ))
            ) : (
              <motion.div 
                // variants={fadeIn}
                initial="hidden"
                animate="visible"
                className={`text-center py-12 rounded-2xl backdrop-blur-sm ${
                  isDark ? 'bg-gray-800/40 text-gray-400 border border-gray-700/50' : 'bg-gray-100 text-gray-500'
                }`}
              >
                <CalendarIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No interviews scheduled for this date.</p>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  // Main Content Component
  const MainContent = () => {
    if (isLoading) {
      return (
        <motion.div 
          // variants={fadeIn}
          initial="hidden"
          animate="visible"
          className="flex justify-center items-center h-64"
        >
          <ArrowPathIcon className="w-8 h-8 animate-spin text-blue-500" />
        </motion.div>
      );
    }

    if (error) {
      return (
        <motion.div 
          // variants={fadeIn}
          initial="hidden"
          animate="visible"
          className={`rounded-2xl p-6 text-center backdrop-blur-sm ${
            isDark ? 'bg-red-900/20 text-red-300 border border-red-700/50' : 'bg-red-100 text-red-700'
          }`}
        >
          <p>Error loading data: {error}</p>
        </motion.div>
      );
    }

    switch (currentView) {
      case 'candidates':
        return (
          <motion.div 
            // variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {filterStatus === 'all' ? 'All Candidates' : filterStatus + ' Candidates'} ({filteredCandidates().length})
              </h2>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2 }}
                onClick={() => setShowInterviewForm(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-xl font-medium hover:from-blue-600 hover:to-indigo-700 transition-all shadow-md"
              >
                <PlusIcon className="w-5 h-5" />
                Schedule Interview
              </motion.button>
            </div>

            {filteredCandidates().length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCandidates().map((candidate, index) => (
                  <motion.div
                    key={candidate._id}
                    // variants={scaleIn}
                    initial="hidden"
                    animate="visible"
                    transition={{ delay: index * 0.1 }}
                  >
                    <CandidateCard candidate={candidate} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <motion.div 
                // variants={fadeIn}
                initial="hidden"
                animate="visible"
                className={`text-center py-12 rounded-2xl backdrop-blur-sm ${
                  isDark ? 'bg-gray-800/40 text-gray-400 border border-gray-700/50' : 'bg-gray-100 text-gray-500'
                }`}
              >
                <UserGroupIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No candidates found matching your criteria</p>
              </motion.div>
            )}
          </motion.div>
        );
      
      case 'interviews':
        return (
          <motion.div 
            // variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                All Interviews ({filteredInterviews().length})
              </h2>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2 }}
                onClick={() => setShowInterviewForm(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-xl font-medium hover:from-blue-600 hover:to-indigo-700 transition-all shadow-md"
              >
                <PlusIcon className="w-5 h-5" />
                Schedule Interview
              </motion.button>
            </div>

            {filteredInterviews().length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredInterviews().map((interview, index) => (
                  <motion.div
                    key={interview._id}
                    // variants={scaleIn}
                    initial="hidden"
                    animate="visible"
                    transition={{ delay: index * 0.1 }}
                  >
                    <InterviewCard interview={interview} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <motion.div 
                // variants={fadeIn}
                initial="hidden"
                animate="visible"
                className={`text-center py-12 rounded-2xl backdrop-blur-sm ${
                  isDark ? 'bg-gray-800/40 text-gray-400 border border-gray-700/50' : 'bg-gray-100 text-gray-500'
                }`}
              >
                <VideoCameraIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No interviews found</p>
              </motion.div>
            )}
          </motion.div>
        );
      
      case 'calendar':
        return <CalendarView />;
      
      default:
        return null;
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gradient-to-br from-[#0B0E11] to-[#111418] text-white' 
        : 'bg-gradient-to-br from-slate-50 to-blue-50 text-gray-900'
    } p-6`}>
      <div className="max-w-[1500px] mx-auto">
        <motion.div 
          // variants={slideUp}
          initial="hidden"
          animate="visible"
          className="mb-8"
        >
          <h1  className="font-bold text-3xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Interview Dashboard</h1>
          <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Manage candidates, schedule interviews, and track hiring progress
          </p>
        </motion.div>

        <DashboardStats />
        <NavigationTabs />
        <SearchFilter />
        <MainContent />

        {/* Modals */}
        <AnimatePresence>
          {showInterviewForm && <InterviewScheduleForm key="interview-schedule-form" />}
          {selectedCandidate && <CandidateDetailModal key="candidate-detail-modal" />}
          {selectedInterview && <InterviewDetailModal key="interview-detail-modal" />}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default HRInterviewPage;