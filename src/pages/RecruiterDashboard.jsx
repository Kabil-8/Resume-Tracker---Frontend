import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import emailjs from 'emailjs-com';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Filter, Zap, Target, Users, Brain, TrendingUp, Search, 
  Bell, Settings, ChevronDown, X, Clock, MapPin, Award, 
  Star, Mail, Phone, Video, Calendar, Download, 
  BarChart, PieChart, LineChart, Activity, TrendingUp as TrendingUpIcon,
  Bookmark, Share, MoreHorizontal, Eye, Edit3, BarChart3, Grid, List,
  Briefcase, GraduationCap, FileText, Clock as ClockIcon, DollarSign,
  ChevronRight, ChevronLeft, Plus, Minus, ExternalLink,
  BarChart as BarChartIcon,
  Cog,
  Sparkles,
  Rocket,
  Lightbulb,
  Crown,
  Target as TargetIcon,
  MessageCircle,
  UserCheck,
  FileStack
} from 'lucide-react';

// Import actions from candidateSlice
import { 
  fetchCandidates, 
  updateCandidateStatusThunk,
  updateFilters,
  searchCandidates,
  clearFilters,
  fetchInterviews,
  addInterview,
  updateInterview,
  deleteInterview
} from '../store/slices/candidateSlice';

// Import Recharts for advanced charts
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart as RechartsLineChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  AreaChart,
  Area,
  ComposedChart,
  Scatter
} from 'recharts';

// Enhanced animations with smoother transitions
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 15, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 120,
      damping: 18,
      mass: 0.8
    }
  }
};

// const cardVariants = {
//   hidden: { scale: 0.95, opacity: 0 },
//   visible: {
//     scale: 1,
//     opacity: 1,
//     transition: {
//       type: "spring",
//       stiffness: 120,
//       damping: 18,
//       mass: 0.8
//     }
//   },
//   hover: {
//     y: -6,
//     scale: 1.02,
//     transition: {
//       type: "spring",
//       stiffness: 400,
//       damping: 20
//     }
//   },
//   tap: {
//     scale: 0.98
//   }
// };

// Enhanced floating animation for elements
const floatVariants = {
  initial: { y: 0 },
  animate: {
    y: [-5, 5, -5],
    transition: {
      duration: 4,
      repeat: Infinity,
      ease: "easeInOut"
    }
  }
};

// Custom tooltip for charts
const CustomTooltip = ({ active, payload, label, theme }) => {
  if (active && payload && payload.length) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`p-3 rounded-lg shadow-lg backdrop-blur-md ${theme === 'dark' ? 'bg-gray-800/90 border border-gray-700' : 'bg-white/90 border border-gray-200'}`}
      >
        <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`} style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </motion.div>
    );
  }
  return null;
};

// Glassmorphism Card Component
const GlassCard = ({ children, className = "", hoverable = false, onClick }) => {
  const { theme } = useSelector((state) => state.ui);
  
  return (
    <motion.div
      // variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover={hoverable ? "hover" : ""}
      whileTap="tap"
      onClick={onClick}
      className={`rounded-2xl p-6 backdrop-blur-md border ${
        theme === 'dark' 
          ? 'bg-gray-800/40 border-gray-700' 
          : 'bg-white/60 border-gray-200'
      } shadow-xl ${className}`}
    >
      {children}
    </motion.div>
  );
};

// Enhanced Badge with animations
const Badge = ({ children, variant = 'default', className = '', pulse = false, shimmer = false }) => {
  const { theme } = useSelector((state) => state.ui);
  const baseClasses = 'text-xs px-2.5 py-1 rounded-full font-medium';
  const variantClasses = {
    default: theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700',
    primary: theme === 'dark' ? 'bg-blue-900/70 text-blue-200' : 'bg-blue-100 text-blue-700',
    success: theme === 'dark' ? 'bg-green-900/70 text-green-200' : 'bg-green-100 text-green-700',
    warning: theme === 'dark' ? 'bg-amber-900/70 text-amber-200' : 'bg-amber-100 text-amber-700',
    danger: theme === 'dark' ? 'bg-red-900/70 text-red-200' : 'bg-red-100 text-red-700',
    premium: 'bg-gradient-to-r from-amber-500 to-yellow-500 text-white shadow-md'
  };
  
  return (
    <motion.span
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`${baseClasses} ${variantClasses[variant]} ${className} ${pulse ? 'animate-pulse' : ''} ${shimmer ? 'animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent bg-[length:200%_100%]' : ''} relative overflow-hidden`}
    >
      {children}
    </motion.span>
  );
};

// Enhanced ProgressBar with animation
const ProgressBar = ({ value, color = 'blue', animated = true, glow = false, className = '' }) => {
  const { theme } = useSelector((state) => state.ui);
  const colorClasses = {
    blue: theme === 'dark' ? 'bg-blue-600' : 'bg-blue-500',
    green: theme === 'dark' ? 'bg-green-600' : 'bg-green-500',
    red: theme === 'dark' ? 'bg-red-600' : 'bg-red-500',
    amber: theme === 'dark' ? 'bg-amber-600' : 'bg-amber-500',
    purple: 'bg-gradient-to-r from-purple-500 to-pink-500'
  };
  
  return (
    <div className={`w-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2 mt-1 overflow-hidden ${glow ? 'shadow-lg shadow-blue-500/20' : ''} ${className}`}>
      <motion.div 
        className={`h-2 rounded-full ${colorClasses[color]} ${glow ? 'shadow-lg shadow-blue-500/40' : ''}`}
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: animated ? 1.5 : 0, ease: "easeOut", delay: 0.3 }}
      ></motion.div>
    </div>
  );
};

const RatingStars = ({ rating }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  
  return (
    <div className="flex items-center">
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: i * 0.1, type: "spring", stiffness: 300, damping: 15 }}
        >
          <Star
            className={`h-3.5 w-3.5 ${
              i < fullStars
                ? 'text-yellow-500 fill-current'
                : i === fullStars && hasHalfStar
                ? 'text-yellow-500 fill-current opacity-50'
                : 'text-gray-300'
            }`}
          />
        </motion.div>
      ))}
      <motion.span 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-xs text-gray-600 ml-1"
      >
        {rating}
      </motion.span>
    </div>
  );
};

const SkillBar = ({ name, level, delay = 0 }) => {
  const { theme } = useSelector((state) => state.ui);
  
  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1">
        <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{name}</span>
        <span className="text-xs text-gray-500">{level}%</span>
      </div>
      <div className={`w-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2`}>
        <motion.div 
          className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-600"
          initial={{ width: 0 }}
          animate={{ width: `${level}%` }}
          transition={{ duration: 1, delay: delay * 0.1, ease: "easeOut" }}
        ></motion.div>
      </div>
    </div>
  );
};

// Enhanced SearchBar with floating effect
const SearchBar = ({ onSearch }) => {
  const { theme } = useSelector((state) => state.ui);
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(query);
  };
  
  return (
    <motion.form 
      onSubmit={handleSubmit} 
      className="relative"
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
    >
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
      <motion.input
        type="text"
        placeholder="Search candidates..."
        className={`pl-10 pr-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-64 transition-all ${
          theme === 'dark' 
            ? 'bg-gray-800/60 border-gray-700 text-white placeholder-gray-400' 
            : 'bg-white/80 border-gray-300 text-gray-900'
        } ${isFocused ? 'shadow-lg' : 'shadow-md'}`}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        whileFocus={{ scale: 1.02 }}
      />
    </motion.form>
  );
};

const CustomSelect = ({ options, value, onChange }) => {
  const { theme } = useSelector((state) => state.ui);
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef(null);
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectRef.current && !selectRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const selectedOption = options.find(option => option.value === value);
  
  return (
    <div className="relative" ref={selectRef}>
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={`w-full flex items-center justify-between px-3 py-2 border rounded-lg text-sm ${
          theme === 'dark'
            ? 'bg-gray-800 border-gray-700 text-white hover:bg-gray-700'
            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
        }`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{selectedOption.label}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="h-4 w-4" />
        </motion.div>
      </motion.button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="recruiter-dropdown-menu"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className={`absolute z-10 w-full mt-1 border rounded-lg shadow-lg py-1 ${
              theme === 'dark'
                ? 'bg-gray-800 border-gray-700'
                : 'bg-white border-gray-200'
            }`}
          >
            {options.map(option => (
              <motion.button
                key={option.value}
                whileHover={{ scale: 1.02, backgroundColor: theme === 'dark' ? 'rgba(55, 65, 81, 0.5)' : 'rgba(243, 244, 246, 0.5)' }}
                className={`w-full text-left px-3 py-2 text-sm ${
                  theme === 'dark'
                    ? `hover:bg-gray-700 ${value === option.value ? 'bg-blue-900 text-blue-200' : 'text-gray-300'}`
                    : `hover:bg-gray-100 ${value === option.value ? 'bg-blue-50 text-blue-700' : 'text-gray-700'}`
                }`}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
              >
                {option.label}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const InterviewScheduleModal = ({ candidate, isOpen, onClose, onSchedule }) => {
  const { theme } = useSelector((state) => state.ui);
  const [interviewData, setInterviewData] = useState({
    candidateId: candidate?._id || '',
    interviewer: '',
    date: '',
    mode: 'online',
    interviewType: 'hr'
  });

  useEffect(() => {
    if (candidate && isOpen) {
      // Set default values based on candidate
      setInterviewData({
        candidateId: candidate._id,
        interviewer: candidate.assignedRecruiter || '',
        date: new Date().toISOString().slice(0, 16),
        mode: 'online',
        interviewType: 'hr'
      });
    }
  }, [candidate, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSchedule({
      candidateId: candidate._id,
      candidateName: candidate.name,
      ...interviewData
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className={`rounded-2xl p-6 w-full max-w-md ${
          theme === 'dark' 
            ? 'bg-gray-800 border border-gray-700' 
            : 'bg-white border border-gray-100 shadow-xl'
        }`}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
            Schedule Interview with {candidate?.name}
          </h3>
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose} 
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </motion.button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Interview Type
            </label>
            <select
              className={`w-full px-3 py-2 border rounded-lg ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              value={interviewData.interviewType}
              onChange={(e) => setInterviewData({...interviewData, interviewType: e.target.value})}
              required
            >
              <option value="hr">HR Interview</option>
              <option value="technical">Technical Interview</option>
              <option value="managerial">Managerial Interview</option>
              <option value="cultural">Cultural Fit Interview</option>
              <option value="final">Final Round</option>
            </select>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Interview Mode
            </label>
            <select
              className={`w-full px-3 py-2 border rounded-lg ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              value={interviewData.mode}
              onChange={(e) => setInterviewData({...interviewData, mode: e.target.value})}
              required
            >
              <option value="online">Online</option>
              <option value="offline">Offline</option>
            </select>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Interviewer ID
            </label>
            <input
              type="text"
              className={`w-full px-3 py-2 border rounded-lg ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              value={interviewData.interviewer}
              onChange={(e) => setInterviewData({...interviewData, interviewer: e.target.value})}
              placeholder="Enter interviewer ID"
              required
            />
          </div>

          <div>
            <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Date & Time
            </label>
            <input
              type="datetime-local"
              className={`w-full px-3 py-2 border rounded-lg ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              value={interviewData.date}
              onChange={(e) => setInterviewData({...interviewData, date: e.target.value})}
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className={`px-4 py-2 rounded-lg ${
                theme === 'dark'
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Cancel
            </motion.button>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Schedule Interview
            </motion.button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

const ContactModal = ({ candidate, method, isOpen, onClose, onSchedule }) => {
  const { theme } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);
  const [contactData, setContactData] = useState({
    date: '',
    time: '',
    message: '',
    subject: '',
    mailType: 'general',
    resumeLink: '' // Add resume link to state
  });
  const [attachments, setAttachments] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const fileInputRef = useRef(null);

  // Enhanced Email templates with proper structure
  const emailTemplates = useMemo(() => ({
    general: {
      subject: `Contact regarding your application - ${candidate?.name}`,
      message: `Thank you for your interest in joining our team. We would like to schedule a ${method.toLowerCase()} to discuss your application further.`
    },
    interview: {
      subject: `Interview Invitation - ${candidate?.name}`,
      message: `We are impressed with your profile and would like to invite you for an interview.\n\nPlease find the details below:\n\nDate: {date}\nTime: {time}\nMode: ${method}\n\nWe look forward to speaking with you.`
    },
    offer: {
      subject: `Job Offer - ${candidate?.name}`,
      message: `We are delighted to offer you the position at our company!\n\nPlease review the attached offer letter and let us know if you have any questions.\n\nWe are excited about the possibility of you joining our team.`
    },
    rejection: {
      subject: `Update on your application - ${candidate?.name}`,
      message: `Thank you for your interest in our company and for taking the time to interview with us.\n\nAfter careful consideration, we have decided to move forward with other candidates whose qualifications more closely match our current needs.\n\nWe wish you the best in your job search.`
    }
  }), [candidate, method, user]);

  // Check if EmailJS is properly configured
  const isEmailConfigured = useMemo(() => {
    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const userId = import.meta.env.VITE_EMAILJS_USER_ID;
    return !!(serviceId && userId);
  }, []);

  useEffect(() => {
    if (candidate && isOpen) {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      // Set default mail type based on method
      let defaultMailType = 'general';
      if (method.includes('Interview')) defaultMailType = 'interview';
      if (method.includes('Offer')) defaultMailType = 'offer';

      setContactData(prev => ({
        ...prev,
        date: tomorrow.toISOString().split('T')[0],
        time: '10:00',
        mailType: defaultMailType,
        subject: emailTemplates[defaultMailType]?.subject || emailTemplates.general.subject,
        message: emailTemplates[defaultMailType]?.message || emailTemplates.general.message,
        resumeLink: candidate.resumeLink || candidate.resume_url || '' // Pre-populate with candidate's resume link if available
      }));
    }
  }, [candidate, isOpen, method, emailTemplates]);

  // Update content when mail type changes
  useEffect(() => {
    if (contactData.mailType && emailTemplates[contactData.mailType]) {
      setContactData(prev => ({
        ...prev,
        subject: emailTemplates[contactData.mailType].subject,
        message: emailTemplates[contactData.mailType].message
          .replace('{date}', prev.date)
          .replace('{time}', prev.time)
      }));
    }
  }, [contactData.mailType, emailTemplates]);

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    const validFiles = files.filter(file => {
      // Check file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        alert(`File ${file.name} is too large. Maximum size is 5MB.`);
        return false;
      }
      
      // Check file type
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg',
        'image/png',
        'text/plain'
      ];
      
      if (!allowedTypes.includes(file.type)) {
        alert(`File ${file.name} is not a supported file type.`);
        return false;
      }
      
      return true;
    });

    setAttachments(prev => [...prev, ...validFiles]);
  };

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // Function to convert files to Base64 for attachments
  const toBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64Data = reader.result.split(',')[1]; // remove "data:...;base64,"
        resolve({ name: file.name, data: base64Data });
      };
      reader.onerror = (error) => reject(error);
    });

  // Function to validate template parameters
  const validateTemplateParams = (params) => {
    const required = ['to_email', 'to_name', 'candidate_name', 'custom_message', 'recruiter_name', 'company_name'];
    const missing = required.filter(key => !params[key] || params[key].trim() === '');
    
    if (missing.length > 0) {
      throw new Error(`Missing required fields: ${missing.join(', ')}`);
    }

    // Ensure all values are strings
    Object.keys(params).forEach(key => {
      if (params[key] === null || params[key] === undefined) {
        params[key] = '';
      }
    });

    return params;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isEmailConfigured) {
      alert('Email service is not configured. Please contact your administrator.');
      return;
    }
    
    setIsSending(true);
    
    try {
      // Convert files to Base64 for attachment
      let attachmentsBase64 = [];
      if (attachments.length > 0) {
        attachmentsBase64 = await Promise.all(attachments.map(toBase64));
      }

      // Prepare template parameters
      const templateParams = {
        to_email: candidate.email || '',
        to_name: candidate.name || '',
        candidate_name: candidate.name || '',
        custom_message: contactData.message || '',
        contact_method: method || '',
        scheduled_date: contactData.date ? new Date(contactData.date).toLocaleDateString() : '',
        scheduled_time: contactData.time || '',
        subject: contactData.subject || '',
        recruiter_name: user?.name || 'Recruiter',
        recruiter_role: user?.role || 'Recruitment Team',
        recruiter_email: user?.email || 'recruiter@company.com',
        recruiter_phone: user?.phone || '',
        company_name: "Your Company Name",
        reply_to: user?.email || 'recruiter@company.com',
        resume_link: contactData.resumeLink || '', // Add resume link to template params
        has_attachments: attachmentsBase64.length > 0 ? 'true' : 'false',
        attachment_names: attachmentsBase64.map(file => file.name).join(', ') || 'None'
      };

      // Add attachments (up to 3)
      attachmentsBase64.forEach((file, index) => {
        if (index < 3) {
          templateParams[`attachment${index + 1}`] = file.data;
          templateParams[`attachment${index + 1}_name`] = file.name;
        }
      });

      // Validate parameters
      const validatedParams = validateTemplateParams(templateParams);
      
      console.log('Sending email with validated params:', validatedParams);
      
      // Determine which template to use based on mail type
      let templateId;
      switch(contactData.mailType) {
        case 'interview':
          templateId = import.meta.env.VITE_EMAILJS_INTERVIEW_TEMPLATE_ID;
          break;
        case 'offer':
          templateId = import.meta.env.VITE_EMAILJS_OFFER_TEMPLATE_ID;
          break;
        case 'rejection':
          templateId = import.meta.env.VITE_EMAILJS_REJECTION_TEMPLATE_ID;
          break;
        default:
          templateId = import.meta.env.VITE_EMAILJS_CONTACT_TEMPLATE_ID;
      }

      const response = await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        templateId,
        validatedParams,
        import.meta.env.VITE_EMAILJS_USER_ID
      );
      
      console.log('Email sent successfully:', response);
      
      let successMessage = `Email sent to ${candidate.name} successfully!`;
      if (attachmentsBase64.length > 0) {
        successMessage += ` ${attachmentsBase64.length} attachment(s) included.`;
      }
      if (contactData.resumeLink) {
        successMessage += ` Offer Letter link included.`;
      }
      alert(successMessage);
      
      onSchedule({
        to: candidate.email,
        subject: contactData.subject,
        body: contactData.message,
        method: method,
        scheduled: `${contactData.date} at ${contactData.time}`,
        mailType: contactData.mailType,
        attachments: attachmentsBase64.map(file => file.name),
        resumeLink: contactData.resumeLink
      });
      
      onClose();
    } catch (error) {
      console.error('Failed to send email:', error);
      
      // More specific error messages
      if (error.text && error.text.includes('dynamic variables')) {
        alert('Template error: Some email template variables are missing or invalid. Please check your template configuration.');
      } else if (error.text) {
        alert(`Email service error: ${error.text}`);
      } else {
        alert(`Failed to send email: ${error.message || 'Please try again.'}`);
      }
    } finally {
      setIsSending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className={`rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto ${
          theme === 'dark' 
            ? 'bg-gray-800 border-gray-700' 
            : 'bg-white border-gray-100 shadow-xl'
        }`}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
            Contact {candidate?.name} via {method}
          </h3>
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose} 
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </motion.button>
        </div>

        {!isEmailConfigured && (
          <div className={`mb-4 p-3 rounded-lg ${theme === 'dark' ? 'bg-red-900 text-red-200' : 'bg-red-100 text-red-800'}`}>
            <p className="text-sm">Email service is not configured. Please set up EmailJS environment variables.</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Mail Type Selection */}
          <div>
            <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Mail Type
            </label>
            <select
              className={`w-full px-3 py-2 border rounded-lg ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              value={contactData.mailType}
              onChange={(e) => setContactData({...contactData, mailType: e.target.value})}
            >
              <option value="general">General Contact</option>
              <option value="interview">Interview Invitation</option>
              <option value="offer">Job Offer</option>
              <option value="rejection">Rejection Notice</option>
            </select>
            <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Select the type of email to send. The content will be automatically adjusted.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Date
              </label>
              <input
                type="date"
                className={`w-full px-3 py-2 border rounded-lg ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                value={contactData.date}
                onChange={(e) => setContactData({...contactData, date: e.target.value})}
                required
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Time
              </label>
              <input
                type="time"
                className={`w-full px-3 py-2 border rounded-lg ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                value={contactData.time}
                onChange={(e) => setContactData({...contactData, time: e.target.value})}
                required
              />
            </div>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Subject
            </label>
            <input
              type="text"
              className={`w-full px-3 py-2 border rounded-lg ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              value={contactData.subject}
              onChange={(e) => setContactData({...contactData, subject: e.target.value})}
              required
            />
          </div>

          {/* Resume Link Field */}
          <div>
            <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Offer Letter Link
            </label>
            <input
              type="url"
              className={`w-full px-3 py-2 border rounded-lg ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              value={contactData.resumeLink}
              onChange={(e) => setContactData({...contactData, resumeLink: e.target.value})}
              placeholder="https://drive.google.com/offer-letter-link"
            />
            <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Optional: Include a link to the candidate's resume or portfolio
            </p>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Message
            </label>
            <textarea
              className={`w-full px-3 py-2 border rounded-lg ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              rows={6}
              value={contactData.message}
              onChange={(e) => setContactData({...contactData, message: e.target.value})}
              required
            />
            <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              The email will automatically include scheduling details and contact information.
            </p>
          </div>

          {/* Attachments Section */}
          <div>
            <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Attachments
            </label>
            <div className="space-y-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                multiple
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"
                className="hidden"
              />
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => fileInputRef.current?.click()}
                className={`w-full py-2 border-2 border-dashed rounded-lg flex items-center justify-center gap-2 ${
                  theme === 'dark'
                    ? 'border-gray-600 text-gray-400 hover:border-blue-500 hover:text-blue-400'
                    : 'border-gray-300 text-gray-500 hover:border-blue-400 hover:text-blue-600'
                }`}
              >
                <FileStack className="h-4 w-4" />
                Add Attachments
              </motion.button>
              
              {/* Attachment List */}
              {attachments.length > 0 && (
                <div className="space-y-2">
                  {attachments.map((file, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex items-center justify-between p-2 rounded-lg ${
                        theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-gray-400" />
                        <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          {file.name}
                        </span>
                        <span className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                          ({(file.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </div>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => removeAttachment(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </motion.button>
                    </motion.div>
                  ))}
                </div>
              )}
              
              <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                Supported files: PDF, DOC, DOCX, JPG, PNG, TXT (Max 5MB each)
                {contactData.mailType === 'offer' && (
                  <span className="block mt-1 text-amber-500">
                    💡 For offer letters, we recommend attaching the formal offer document.
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className={`px-4 py-2 rounded-lg ${
                theme === 'dark'
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Cancel
            </motion.button>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              disabled={!isEmailConfigured || isSending}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                isEmailConfigured 
                  ? 'bg-blue-600 text-white hover:bg-blue-700' 
                  : 'bg-gray-400 text-gray-200 cursor-not-allowed'
              }`}
            >
              {isSending ? (
                <>
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="inline-block"
                  >
                    ⏳
                  </motion.span>
                  Sending...
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4" />
                  Send & Schedule
                </>
              )}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

const CandidateStatusChart = () => {
  const { theme } = useSelector((state) => state.ui);
  const { candidates } = useSelector((state) => state.candidates);
  
  // Calculate status counts
  const statusCounts = useMemo(() => {
    const counts = {
      'Applied': 0,
      'Pending': 0,
      'Shortlisted': 0,
      'Interview Scheduled': 0,
      'Rejected': 0,
      'Hired': 0,
      'On Hold': 0,
      'Withdrawn': 0
    };
    
    candidates.forEach(candidate => {
      if (candidate.status && counts.hasOwnProperty(candidate.status)) {
        counts[candidate.status]++;
      }
    });
    
    return counts;
  }, [candidates]);
  
  const maxCount = Math.max(...Object.values(statusCounts));
  const statusColors = {
    'Applied': 'bg-blue-500',
    'Pending': 'bg-amber-500',
    'Shortlisted': 'bg-green-500',
    'Interview Scheduled': 'bg-purple-500',
    'Rejected': 'bg-red-500',
    'Hired': 'bg-teal-500',
    'On Hold': 'bg-gray-500',
    'Withdrawn': 'bg-orange-500'
  };
  
  return (
    <GlassCard>
      <div className="flex justify-between items-center mb-6">
        <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
          Candidate Status Distribution
        </h2>
      </div>
      
      <div className="space-y-4">
        {Object.entries(statusCounts).map(([status, count]) => (
          <motion.div 
            key={status}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 * Object.keys(statusCounts).indexOf(status) }}
            className="flex items-center"
          >
            <div className="w-32">
              <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                {status}
              </span>
            </div>
            <div className="flex-1 ml-2">
              <div className="flex items-center">
                <motion.div 
                  className={`h-2 rounded-l-full ${statusColors[status]}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${maxCount ? (count / maxCount) * 70 : 0}%` }}
                  transition={{ duration: 1, delay: 0.2 * Object.keys(statusCounts).indexOf(status) }}
                ></motion.div>
                <div 
                  className={`h-2 rounded-r-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}
                  style={{ width: `${maxCount ? 100 - (count / maxCount) * 70 : 100}%` }}
                ></div>
              </div>
            </div>
            <div className="w-8 text-right">
              <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                {count}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  );
};

const ExperienceDistributionChart = () => {
  const { theme } = useSelector((state) => state.ui);
  const { candidates } = useSelector((state) => state.candidates);
  
  const experienceData = useMemo(() => {
    const ranges = [
      { range: '0-2 years', min: 0, max: 2, count: 0 },
      { range: '3-5 years', min: 3, max: 5, count: 0 },
      { range: '6-8 years', min: 6, max: 8, count: 0 },
      { range: '9-12 years', min: 9, max: 12, count: 0 },
      { range: '13+ years', min: 13, max: Infinity, count: 0 }
    ];
    
    candidates.forEach(candidate => {
      const exp = candidate.experience || 0;
      for (const range of ranges) {
        if (exp >= range.min && exp <= range.max) {
          range.count++;
          break;
        }
      }
    });
    
    return ranges;
  }, [candidates]);
  
  return (
    <GlassCard>
      <div className="flex justify-between items-center mb-6">
        <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
          Experience Distribution
        </h2>
      </div>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsBarChart
            data={experienceData}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
            <XAxis 
              dataKey="range" 
              stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} 
              fontSize={12}
            />
            <YAxis 
              stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} 
              fontSize={12}
            />
            <Tooltip 
              content={<CustomTooltip theme={theme} />}
              cursor={{ fill: theme === 'dark' ? 'rgba(55, 65, 81, 0.5)' : 'rgba(229, 231, 235, 0.5)' }}
            />
            <Bar 
              dataKey="count" 
              name="Candidates" 
              fill="#3b82f6" 
              radius={[4, 4, 0, 0]}
            />
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
};

const SkillsRadarChart = () => {
  const { theme } = useSelector((state) => state.ui);
  const { candidates } = useSelector((state) => state.candidates);
  
  const skillsData = useMemo(() => {
    const skillCounts = {};
    
    candidates.forEach(candidate => {
      if (candidate.keySkills && Array.isArray(candidate.keySkills)) {
        candidate.keySkills.forEach(skill => {
          skillCounts[skill] = (skillCounts[skill] || 0) + 1;
        });
      }
    });
    
    // Get top 6 skills
    const topSkills = Object.entries(skillCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([skill, count]) => ({
        skill,
        count,
        percentage: Math.round((count / candidates.length) * 100)
      }));
    
    return topSkills;
  }, [candidates]);
  
  const dataForRadar = skillsData.map(item => ({
    subject: item.skill,
    A: item.percentage,
    fullMark: 100
  }));
  
  const COLORS = ['#3b82f6', '#10b981', '#ef4444', '#8b5cf6', '#f59e0b', '#ec4899'];
  
  return (
    <GlassCard>
      <div className="flex justify-between items-center mb-6">
        <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
          Top Skills Distribution
        </h2>
      </div>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={dataForRadar}>
            <PolarGrid stroke={theme === 'dark' ? '#4b5563' : '#d1d5db'} />
            <PolarAngleAxis 
              dataKey="subject" 
              tick={{ fill: theme === 'dark' ? '#e5e7eb' : '#4b5563', fontSize: 10 }}
            />
            <PolarRadiusAxis 
              angle={30} 
              domain={[0, 100]} 
              tick={{ fill: theme === 'dark' ? '#9ca3af' : '#6b7280', fontSize: 10 }}
            />
            <Radar
              name="Skills"
              dataKey="A"
              stroke={COLORS[0]}
              fill={COLORS[0]}
              fillOpacity={0.6}
            />
            <Tooltip 
              content={<CustomTooltip theme={theme} />}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 grid grid-cols-2 gap-2">
        {skillsData.map((skill, index) => (
          <motion.div 
            key={skill.skill}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center"
          >
            <div 
              className="w-3 h-3 rounded-full mr-2" 
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            ></div>
            <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              {skill.skill}
            </span>
            <span className={`text-xs ml-auto ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
              {skill.count}
            </span>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  );
};

const HiringFunnelChart = () => {
  const { theme } = useSelector((state) => state.ui);
  const { candidates } = useSelector((state) => state.candidates);
  
  const funnelData = useMemo(() => {
    const stages = [
      { name: 'Applied', value: 0 },
      { name: 'Screened', value: 0 },
      { name: 'Interviewed', value: 0 },
      { name: 'Offered', value: 0 },
      { name: 'Hired', value: 0 }
    ];
    
    candidates.forEach(candidate => {
      if (candidate.status === 'Applied') stages[0].value++;
      if (candidate.status === 'Shortlisted' || candidate.status === 'Pending') stages[1].value++;
      if (candidate.status === 'Interview Scheduled') stages[2].value++;
      if (candidate.status === 'Hired') stages[4].value++;
    });
    
    // Calculate offered based on some logic (for demo purposes)
    stages[3].value = Math.floor(stages[2].value * 0.7);
    
    return stages;
  }, [candidates]);
  
  return (
    <GlassCard>
      <div className="flex justify-between items-center mb-6">
        <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
          Hiring Funnel
        </h2>
      </div>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsBarChart
            data={funnelData}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} horizontal={false} />
            <XAxis 
              type="number" 
              stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} 
              fontSize={12}
            />
            <YAxis 
              dataKey="name" 
              type="category" 
              stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} 
              fontSize={12}
            />
            <Tooltip 
              content={<CustomTooltip theme={theme} />}
              cursor={{ fill: theme === 'dark' ? 'rgba(55, 65, 81, 0.5)' : 'rgba(229, 231, 235, 0.5)' }}
            />
            <Bar 
              dataKey="value" 
              name="Candidates" 
              fill="#8b5cf6" 
              radius={[0, 4, 4, 0]}
            />
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 flex justify-between items-center">
        <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
          Conversion Rate
        </div>
        <div className="text-sm font-semibold text-green-500">
          {funnelData[4].value > 0 ? ((funnelData[4].value / funnelData[0].value) * 100).toFixed(1) : 0}%
        </div>
      </div>
    </GlassCard>
  );
};

const UpcomingInterviews = () => {
  const { theme } = useSelector((state) => state.ui);
  const { interviews, candidates } = useSelector((state) => state.candidates);
  const dispatch = useDispatch();
  
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [showAllInterviews, setShowAllInterviews] = useState(false);

  // Fetch all interviews when "View all" is clicked
  useEffect(() => {
    if (showAllInterviews) {
      dispatch(fetchInterviews());
    }
  }, [showAllInterviews, dispatch]);

  // In UpcomingInterviews component
  const upcomingInterviews = useMemo(() => {
    const filteredInterviews = interviews
      .filter(interview => new Date(interview.date) > new Date())
      .sort((a, b) => new Date(a.date) - new Date(b.date)); // Changed from scheduledDate to date
      
    return showAllInterviews ? filteredInterviews : filteredInterviews.slice(0, 5);
  }, [interviews, showAllInterviews]);

  const handleAddInterview = () => {
    setSelectedCandidate(null);
    setShowInterviewModal(true);
  };

  const handleInterviewSubmit = (interviewData) => {
    // Convert the data structure to match what your backend expects
    const formattedInterviewData = {
      candidate: interviewData.candidateId,
      interviewer: interviewData.interviewer,
      date: interviewData.date,
      mode: interviewData.mode,
      interviewType: interviewData.interviewType,
      status: 'scheduled'
    };
    
    // Dispatch action to add interview
    dispatch(addInterview(formattedInterviewData));
    
    // Update candidate status to Interview Scheduled if a candidate was selected
    if (interviewData.candidateId) {
      dispatch(updateCandidateStatusThunk({ 
        id: interviewData.candidateId, 
        status: 'Interview Scheduled' 
      }));
    }
  };

  const handleViewAll = () => {
    setShowAllInterviews(true);
  };

  const handleCollapse = () => {
    setShowAllInterviews(false);
  };
  
  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-4">
        <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
          Upcoming Interviews
        </h2>
        {!showAllInterviews ? (
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`text-sm ${theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-800'}`}
            onClick={handleViewAll}
          >
            View all
          </motion.button>
        ) : (
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`text-sm ${theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-800'}`}
            onClick={handleCollapse}
          >
            Show less
          </motion.button>
        )}
      </div>
      
      <div className="space-y-4">
        {upcomingInterviews.length > 0 ? (
          upcomingInterviews.map((interview, index) => (
            <motion.div 
              key={interview._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`flex items-start p-3 rounded-lg border ${
                theme === 'dark'
                  ? 'border-gray-700 hover:border-blue-700'
                  : 'border-gray-200 hover:border-blue-300'
              } transition-colors`}
            >
              <div className={`p-2 rounded-lg mr-3 ${
                theme === 'dark' ? 'bg-blue-900' : 'bg-blue-100'
              }`}>
                <Calendar className="h-5 w-5 text-blue-500" />
              </div>
              <div className="flex-1">
                <h4 className={`font-medium text-sm ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                  {interview.candidateName}
                </h4>
                <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  {interview.interviewType} • {new Date(interview.date).toLocaleString()}
                </p>
                <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                  Interviewer: {interview.interviewer}
                </p>
                <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                  Mode: {interview.mode}
                </p>
              </div>
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className={`p-1 rounded-md ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
              >
                <MoreHorizontal className="h-4 w-4 text-gray-400" />
              </motion.button>
            </motion.div>
          ))
        ) : (
          <div className={`text-center py-4 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
            <p>No upcoming interviews</p>
          </div>
        )}
      </div>
      
      <motion.button 
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={`w-full mt-4 py-2 text-sm font-medium rounded-lg border border-dashed ${
          theme === 'dark'
            ? 'text-blue-400 hover:text-blue-300 border-gray-600 hover:border-blue-700'
            : 'text-blue-600 hover:text-blue-800 border-gray-300 hover:border-blue-300'
        } transition-colors`}
        onClick={handleAddInterview}
      >
        + Schedule New Interview
      </motion.button>

      {/* Interview Schedule Modal */}
      <InterviewScheduleModal
        candidate={selectedCandidate}
        isOpen={showInterviewModal}
        onClose={() => setShowInterviewModal(false)}
        onSchedule={handleInterviewSubmit}
      />
    </GlassCard>
  );
};

// New component for candidate performance metrics
const CandidatePerformanceChart = () => {
  const { theme } = useSelector((state) => state.ui);
  const { candidates } = useSelector((state) => state.candidates);
  
  const performanceData = useMemo(() => {
    // Generate sample performance data (in a real app, this would come from actual metrics)
    return [
      { name: 'Jan', candidates: 45, hired: 8 },
      { name: 'Feb', candidates: 52, hired: 12 },
      { name: 'Mar', candidates: 48, hired: 10 },
      { name: 'Apr', candidates: 78, hired: 15 },
      { name: 'May', candidates: 65, hired: 14 },
      { name: 'Jun', candidates: 90, hired: 18 },
    ];
  }, [candidates]);
  
  return (
    <GlassCard>
      <div className="flex justify-between items-center mb-6">
        <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
          Hiring Performance
        </h2>
        <Badge variant="primary">Last 6 months</Badge>
      </div>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={performanceData}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
            <XAxis 
              dataKey="name" 
              stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} 
              fontSize={12}
            />
            <YAxis 
              stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} 
              fontSize={12}
            />
            <Tooltip 
              content={<CustomTooltip theme={theme} />}
              cursor={{ fill: theme === 'dark' ? 'rgba(55, 65, 81, 0.5)' : 'rgba(229, 231, 235, 0.5)' }}
            />
            <Bar 
              dataKey="candidates" 
              name="Candidates" 
              fill="#3b82f6" 
              radius={[4, 4, 0, 0]}
              opacity={0.8}
            />
            <Line 
              type="monotone" 
              dataKey="hired" 
              name="Hired" 
              stroke="#10b981" 
              strokeWidth={2}
              dot={{ fill: '#10b981', r: 4, strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      
      <div className="flex justify-between items-center mt-4">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-blue-500 rounded mr-2"></div>
          <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Total Candidates</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-green-500 rounded mr-2"></div>
          <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Hired</span>
        </div>
      </div>
    </GlassCard>
  );
};

// New component for recruitment pipeline
const RecruitmentPipeline = () => {
  const { theme } = useSelector((state) => state.ui);
  const { candidates } = useSelector((state) => state.candidates);
  
  const pipelineData = useMemo(() => {
    return [
      { stage: 'Sourced', value: candidates.length, color: '#3b82f6' },
      { stage: 'Screened', value: candidates.filter(c => c.status === 'Shortlisted' || c.status === 'Pending').length, color: '#8b5cf6' },
      { stage: 'Interview', value: candidates.filter(c => c.status === 'Interview Scheduled').length, color: '#ec4899' },
      { stage: 'Offer', value: Math.floor(candidates.filter(c => c.status === 'Interview Scheduled').length * 0.4), color: '#f59e0b' },
      { stage: 'Hired', value: candidates.filter(c => c.status === 'Hired').length, color: '#10b981' },
    ];
  }, [candidates]);
  
  return (
    <GlassCard>
      <div className="flex justify-between items-center mb-6">
        <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
          Recruitment Pipeline
        </h2>
      </div>
      
      <div className="space-y-4">
        {pipelineData.map((item, index) => (
          <motion.div 
            key={item.stage}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center"
          >
            <div className="w-24">
              <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                {item.stage}
              </span>
            </div>
            <div className="flex-1 mx-3">
              <div className="flex items-center">
                <motion.div 
                  className="h-2 rounded-l-full"
                  style={{ backgroundColor: item.color, width: `${(item.value / pipelineData[0].value) * 100}%` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${(item.value / pipelineData[0].value) * 100}%` }}
                  transition={{ duration: 1, delay: index * 0.1 }}
                ></motion.div>
                <div 
                  className={`h-2 rounded-r-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}
                  style={{ width: `${100 - (item.value / pipelineData[0].value) * 100}%` }}
                ></div>
              </div>
            </div>
            <div className="w-8 text-right">
              <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                {item.value}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  );
};

// Main components with theme support
// Main components with theme support
const KanbanBoard = () => {
  const { theme } = useSelector((state) => state.ui);
  const { candidates } = useSelector((state) => state.candidates);
  const dispatch = useDispatch();
  
  const kanbanStages = [
    { id: 'applied', title: 'New Applications', color: 'bg-blue-200' },
    { id: 'pending', title: 'Pending Review', color: 'bg-amber-200' },
    { id: 'shortlisted', title: 'Shortlisted', color: 'bg-green-200' },
    { id: 'interview scheduled', title: 'Interviews', color: 'bg-purple-200' },
    { id: 'hired', title: 'Hired', color: 'bg-teal-200' },
    { id: 'rejected', title: 'Rejected', color: 'bg-red-200' }
  ];

  // Pagination state for each column
  const [pagination, setPagination] = useState(
    kanbanStages.reduce((acc, stage) => {
      acc[stage.id] = {
        currentPage: 1,
        pageSize: 3, // Show 3 candidates per page per column
        totalItems: 0
      };
      return acc;
    }, {})
  );

  // Calculate paginated candidates for each stage
  const getPaginatedCandidates = (stageId) => {
    const stageCandidates = candidates.filter(candidate => 
      candidate.status.toLowerCase() === stageId
    );
    
    const stagePagination = pagination[stageId];
    const startIndex = (stagePagination.currentPage - 1) * stagePagination.pageSize;
    const endIndex = startIndex + stagePagination.pageSize;
    
    return {
      candidates: stageCandidates.slice(startIndex, endIndex),
      totalItems: stageCandidates.length,
      totalPages: Math.ceil(stageCandidates.length / stagePagination.pageSize),
      currentPage: stagePagination.currentPage,
      hasNextPage: endIndex < stageCandidates.length,
      hasPrevPage: startIndex > 0
    };
  };

  // Update pagination totals when candidates change
  useEffect(() => {
    setPagination(prev => {
      const newPagination = { ...prev };
      kanbanStages.forEach(stage => {
        const stageCandidates = candidates.filter(candidate => 
          candidate.status.toLowerCase() === stage.id
        );
        newPagination[stage.id] = {
          ...newPagination[stage.id],
          totalItems: stageCandidates.length
        };
      });
      return newPagination;
    });
  }, [candidates]);

  const moveCard = (candidateId, newStatus) => {
    dispatch(updateCandidateStatusThunk({ id: candidateId, status: newStatus }));
  };

  const handlePageChange = (stageId, newPage) => {
    setPagination(prev => ({
      ...prev,
      [stageId]: {
        ...prev[stageId],
        currentPage: newPage
      }
    }));
  };

  return (
    <div className={`rounded-xl p-6 border ${
      theme === 'dark' 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white border-gray-100 shadow-sm'
    }`}>
      <div className="flex justify-between items-center mb-6">
        <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
          Hiring Pipeline
        </h2>
        <button className={`text-sm flex items-center ${
          theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-800'
        }`}>
          <BarChart3 className="h-4 w-4 mr-1" />
          Analytics
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        {kanbanStages.map(stage => {
          const paginatedData = getPaginatedCandidates(stage.id);
          
          return (
            <div key={stage.id} className="flex flex-col">
              <div className={`p-3 rounded-t-lg ${stage.color} flex justify-between items-center ${
                theme === 'dark' ? 'text-gray-900' : ''
              }`}>
                <span className="font-medium text-sm">{stage.title}</span>
                <span className={`rounded-full px-2 py-1 text-xs font-medium ${
                  theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-800'
                }`}>
                  {paginatedData.totalItems}
                </span>
              </div>
              
              <div className={`p-2 rounded-b-lg flex-1 min-h-40 ${
                theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
              }`}>
                {paginatedData.candidates.length > 0 ? (
                  <>
                    {paginatedData.candidates.map(candidate => (
                      <motion.div
                        key={candidate._id}
                        layout
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        onDragEnd={(e, info) => {
                          if (info.offset.x > 100) {
                            // Move to next stage
                            const currentIndex = kanbanStages.findIndex(s => s.id === candidate.status);
                            if (currentIndex < kanbanStages.length - 1) {
                              moveCard(candidate._id, kanbanStages[currentIndex + 1].id);
                            }
                          } else if (info.offset.x < -100) {
                            // Move to previous stage
                            const currentIndex = kanbanStages.findIndex(s => s.id === candidate.status);
                            if (currentIndex > 0) {
                              moveCard(candidate._id, kanbanStages[currentIndex - 1].id);
                            }
                          }
                        }}
                        className={`p-3 rounded-lg mb-2 cursor-grab active:cursor-grabbing ${
                          theme === 'dark' 
                            ? 'bg-gray-800 border border-gray-700' 
                            : 'bg-white shadow-sm'
                        }`}
                      >
                        <h4 className={`font-medium text-sm ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                          {candidate.name}
                        </h4>
                        <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          {candidate.role || 'Not specified'}
                        </p>
                        <div className="flex justify-between items-center mt-2">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            candidate.priority === 'High' 
                              ? theme === 'dark' ? 'bg-red-900 text-red-200' : 'bg-red-100 text-red-800'
                              : candidate.priority === 'Medium'
                                ? theme === 'dark' ? 'bg-amber-900 text-amber-200' : 'bg-amber-100 text-amber-800'
                                : theme === 'dark' ? 'bg-green-900 text-green-200' : 'bg-green-100 text-green-800'
                          }`}>
                            {candidate.priority || 'Medium'}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                    
                    {/* Pagination Controls */}
                    {paginatedData.totalPages > 1 && (
                      <div className={`flex justify-between items-center mt-3 pt-2 border-t ${
                        theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                      }`}>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handlePageChange(stage.id, paginatedData.currentPage - 1)}
                          disabled={!paginatedData.hasPrevPage}
                          className={`p-1 rounded ${
                            paginatedData.hasPrevPage
                              ? theme === 'dark' 
                                ? 'text-gray-300 hover:bg-gray-700' 
                                : 'text-gray-600 hover:bg-gray-200'
                              : theme === 'dark'
                                ? 'text-gray-600 cursor-not-allowed'
                                : 'text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </motion.button>
                        
                        <span className={`text-xs ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          {paginatedData.currentPage} / {paginatedData.totalPages}
                        </span>
                        
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handlePageChange(stage.id, paginatedData.currentPage + 1)}
                          disabled={!paginatedData.hasNextPage}
                          className={`p-1 rounded ${
                            paginatedData.hasNextPage
                              ? theme === 'dark' 
                                ? 'text-gray-300 hover:bg-gray-700' 
                                : 'text-gray-600 hover:bg-gray-200'
                              : theme === 'dark'
                                ? 'text-gray-600 cursor-not-allowed'
                                : 'text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </motion.button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className={`text-center py-4 ${
                    theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                  }`}>
                    <p className="text-sm">No candidates</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Tabs = ({ tabs, activeTab, onTabChange }) => {
  const { theme } = useSelector((state) => state.ui);
  
  return (
    <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
      {tabs.map(tab => (
        <motion.button
          key={tab.id}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onTabChange(tab.id)}
          className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap flex items-center gap-2 ${
            activeTab === tab.id 
              ? theme === 'dark' 
                ? 'bg-blue-900 text-blue-200 font-medium' 
                : 'bg-blue-100 text-blue-800 font-medium'
              : theme === 'dark'
                ? 'text-gray-400 hover:bg-gray-700'
                : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <span>{tab.label}</span>
          {tab.count !== undefined && (
            <motion.span 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={`px-1.5 py-0.5 rounded-full text-xs ${
                activeTab === tab.id 
                  ? theme === 'dark' ? 'bg-blue-800 text-blue-200' : 'bg-blue-200 text-blue-800'
                  : theme === 'dark' ? 'bg-gray-700 text-gray-400' : 'bg-gray-200 text-gray-600'
              }`}
            >
              {tab.count}
            </motion.span>
          )}
        </motion.button>
      ))}
    </div>
  );
};

// Enhanced CandidateCard with improved animations
const CandidateCard = React.memo(({ candidate, expanded, onToggle, onBookmark, viewMode = 'grid', onScheduleInterview, onContact }) => {
  const { theme } = useSelector((state) => state.ui);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  const toggleBookmark = (e) => {
    e.stopPropagation();
    setIsBookmarked(!isBookmarked);
    onBookmark(candidate._id, !isBookmarked);
  };
  
  // Calculate match score based on candidate data
  const calculateMatchScore = useCallback((candidate) => {
    if (!candidate) return 70;
    
    let score = 20; // Base score
    
    // Add points for experience
    if (candidate.experience > 5) score += 10;
    if (candidate.experience > 10) score += 5;
    
    // Add points for skills (assuming 4+ skills is good)
    if (candidate.keySkills && candidate.keySkills.length >= 4) score += 10;
    if (candidate.technicalSkills && candidate.technicalSkills.length >= 3) score += 10;
    
    // Add points for education
    if (candidate.education && candidate.education.length > 0) {
      const highestDegree = candidate.education[0].degree || '';
      if (highestDegree.includes('Bachelor')) score += 5;
      if (highestDegree.includes('Master') || highestDegree.includes('PhD')) score += 10;
    }
    
    // Ensure score doesn't exceed 100
    return Math.min(score, 98);
  }, []);
  
  const matchScore = calculateMatchScore(candidate);
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.98 }}
      transition={{ duration: 0.3, type: "spring" }}
      className={`rounded-2xl overflow-hidden hover:shadow-lg transition-all ${
        theme === 'dark'
          ? 'bg-gradient-to-b from-gray-800/70 to-gray-900/60 border border-gray-700'
          : 'bg-gradient-to-b from-white to-gray-50/80 border border-gray-200'
      } backdrop-blur-sm`}
      onClick={onToggle}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
    >
      <div className="p-5">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-start space-x-3">
            <motion.div
              whileHover={{ scale: 1.1, rotate: 2 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
              className="h-12 w-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg relative shadow-lg"
            >
              {candidate.name ? candidate.name.split(' ').map((n) => n[0]).join('') : '?'}
              {candidate.status.toLowerCase() === 'applied' && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 bg-green-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center shadow-md"
                >
                  !
                </motion.span>
              )}
            </motion.div>
            <div>
              <div className="flex items-center">
                <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                  {candidate.name}
                </h4>
                {candidate.status.toLowerCase() === 'applied' && (
                  <Badge variant="success" className="ml-2" pulse>
                    New
                  </Badge>
                )}
              </div>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                {candidate.role || 'Not specified'}
              </p>
              <div className="flex items-center mt-1">
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  {candidate.candidateId || 'Not specified'}
                </p>
                <span className={`mx-2 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-300'}`}>•</span>
                <span className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                  {candidate.employmentType || 'Full Time'}
                </span>
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Match Score
              </span>
              <Badge className="bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md">
                {matchScore}%
              </Badge>
            </div>
            <ProgressBar value={matchScore} color="green" animated glow={matchScore > 85} />
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className={`flex items-center text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-600'}`}>
            <MapPin className="h-3 w-3 mr-1" />
            {candidate.location || 'Not specified'}
          </div>
          <div className={`flex items-center text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-600'}`}>
            <Clock className="h-3 w-3 mr-1" />
            {candidate.availability || 'Not specified'}
          </div>
          <div className={`flex items-center text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-600'}`}>
            <Award className="h-3 w-3 mr-1" />
            {candidate.experience || 0} years experience
          </div>
          <div className={`flex items-center text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-600'}`}>
            <DollarSign className="h-3 w-3 mr-1" />
            {candidate.expectedSalary || 'Not specified'} LPA
          </div>
        </div>
        
        <div className="flex flex-wrap gap-1 mb-4">
          {candidate.keySkills && candidate.keySkills.slice(0, 4).map((skill) => (
            <Badge 
              key={skill} 
              variant="primary"
              className="shadow-sm"
            >
              {skill}
            </Badge>
          ))}
          {candidate.keySkills && candidate.keySkills.length > 4 && (
            <Badge variant="default">
              +{candidate.keySkills.length - 4} more
            </Badge>
          )}
        </div>
        
        <div className="flex justify-between items-center">
          <span className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
            Status: {candidate.status || 'Pending'}
          </span>
          
          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`p-2 rounded-lg ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors`}
              onClick={toggleBookmark}
            >
              <Bookmark className={`h-4 w-4 ${isBookmarked ? 'text-yellow-500 fill-current' : 'text-gray-400'}`} />
            </motion.button>
            
            {/* <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`p-2 rounded-lg ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors`}
              onClick={(e) => {
                e.stopPropagation();
                alert(`Sharing profile of ${candidate.name}`);
              }}
            >
              <Share className="h-4 w-4 text-gray-400" />
            </motion.button> */}
            
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`p-2 rounded-lg border ${
                theme === 'dark'
                  ? 'border-gray-700 hover:bg-gray-700'
                  : 'border-gray-300 hover:bg-gray-50'
              } transition-colors`}
              onClick={(e) => {
                e.stopPropagation();
                onToggle();
              }}
            >
              <motion.div
                animate={{ rotate: expanded ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="h-4 w-4" />
              </motion.div>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 py-1 text-sm rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md hover:shadow-lg transition-shadow"
              onClick={(e) => {
                e.stopPropagation();
                onContact(candidate, 'Email');
              }}
            >
              Contact
            </motion.button>
          </div>
        </div>
      </div>
      
      <AnimatePresence>
        {expanded && (
          <motion.div
            key="recruiter-expanded-candidate-details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className={`border-t p-5 ${
              theme === 'dark'
                ? 'border-gray-700 bg-gray-900/50'
                : 'border-gray-200 bg-gray-50/70'
            } backdrop-blur-sm`}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <h5 className={`font-medium mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Professional Details
                </h5>
                
                <div className="space-y-3">
                  <div className="flex items-center">
                    <Briefcase className="h-4 w-4 mr-2 text-gray-400" />
                    <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {candidate.currentCompany || 'Not specified'}
                    </span>
                  </div>
                  
                  <div className="flex items-center">
                    <GraduationCap className="h-4 w-4 mr-2 text-gray-400" />
                    <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {candidate.education && candidate.education.length > 0 
                        ? candidate.education[0].degree 
                        : 'Not specified'}
                    </span>
                  </div>
                  
                  <div className="flex items-center">
                    <ClockIcon className="h-4 w-4 mr-2 text-gray-400" />
                    <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Notice Period: {candidate.noticePeriod || 'Not specified'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div>
                <h5 className={`font-medium mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Contact Options
                </h5>
                
                <div className="flex gap-2 flex-wrap">
                  <motion.button
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center gap-1 px-3 py-2 text-sm rounded-lg border ${
                      theme === 'dark'
                        ? 'border-gray-700 text-gray-300 hover:bg-gray-800'
                        : 'border-gray-300 text-gray-700 hover:bg-gray-100'
                    } transition-colors shadow-sm`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onContact(candidate, 'Email');
                    }}
                  >
                    <Mail className="h-4 w-4" />
                    Email
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center gap-1 px-3 py-2 text-sm rounded-lg border ${
                      theme === 'dark'
                        ? 'border-gray-700 text-gray-300 hover:bg-gray-800'
                        : 'border-gray-300 text-gray-700 hover:bg-gray-100'
                    } transition-colors shadow-sm`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onContact(candidate, 'Phone Call');
                    }}
                  >
                    <Phone className="h-4 w-4" />
                    Call
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center gap-1 px-3 py-2 text-sm rounded-lg border ${
                      theme === 'dark'
                        ? 'border-gray-700 text-gray-300 hover:bg-gray-800'
                        : 'border-gray-300 text-gray-700 hover:bg-gray-100'
                    } transition-colors shadow-sm`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onContact(candidate, 'Video Call');
                    }}
                  >
                    <Video className="h-4 w-4" />
                    Video Call
                  </motion.button>
                </div>
              </div>
            </div>
            
            {candidate.keySkills && candidate.keySkills.length > 0 && (
              <>
                <h5 className={`font-medium mb-3 mt-5 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Key Skills Assessment
                </h5>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  {candidate.keySkills.slice(0, 4).map((skill, index) => (
                    <SkillBar key={skill} name={skill} level={80 - (index * 5)} delay={index} />
                  ))}
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});

// Enhanced QuickActionButton with better animations
const QuickActionButton = ({ icon: Icon, text, color, onClick }) => {
  const { theme } = useSelector((state) => state.ui);
  const isDarkMode = theme === 'dark';

  const baseClasses = `p-4 rounded-xl flex flex-col items-center justify-center transition-all duration-300 transform-gpu cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2`;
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
      variants={itemVariants}
      whileHover={{ scale: 1.05, y: -3 }}
      whileTap={{ scale: 0.97 }}
      className={`${baseClasses} ${isDarkMode ? darkModeClasses : lightModeClasses} backdrop-blur-sm`}
      onClick={onClick}
      aria-label={text}
    >
      <motion.div
        whileHover={{ rotate: 5, scale: 1.1 }}
        transition={{ type: "spring", stiffness: 500, damping: 15 }}
        className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700/40' : 'bg-gray-100/70'} mb-2`}
      >
        <Icon className={`w-6 h-6 ${colorClasses[color]}`} />
      </motion.div>
      <span className={`text-xs font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>
        {text}
      </span>
    </motion.button>
  );
};

// Enhanced StatsCard component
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
      variants={itemVariants}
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

      {/* Animated background elements */}
      {color === 'premium' && (
        <>
          <motion.div 
            className="absolute -top-4 -left-4 w-8 h-8 rounded-full bg-amber-400/20 blur-xl"
            animate={{ 
              x: [0, 20, 0],
              y: [0, 15, 0],
            }}
            transition={{ 
              repeat: Infinity,
              duration: 5,
              ease: "easeInOut"
            }}
          />
          <motion.div 
            className="absolute -bottom-4 -right-4 w-8 h-8 rounded-full bg-yellow-400/20 blur-xl"
            animate={{ 
              x: [0, -15, 0],
              y: [0, -20, 0],
            }}
            transition={{ 
              repeat: Infinity,
              duration: 6,
              ease: "easeInOut"
            }}
          />
        </>
      )}
    </motion.div>
  );
};

export const RecruiterDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { theme } = useSelector((state) => state.ui);
  const isDarkMode = theme === 'dark';
  const { candidates, filteredCandidates, isLoading, error, interviews } = useSelector((state) => state.candidates);
  const [showContactModal, setShowContactModal] = useState(false);
  const [contactMethod, setContactMethod] = useState('');
  const [selectedCandidateForContact, setSelectedCandidateForContact] = useState(null);
  const initialSmartFilters = [
    { 
      id: 1, 
      name: 'Top Matches', 
      active: false, 
      icon: '🎯', 
      filter: (candidate) => {
        // Calculate match score based on schema fields
        let score = 20; // Base score
        
        // Experience bonus
        if (candidate.experience > 5) score += 10;
        if (candidate.experience > 10) score += 5;
        
        // Skills bonus
        if (candidate.keySkills && candidate.keySkills.length >= 4) score += 10;
        if (candidate.technicalSkills && candidate.technicalSkills.length >= 3) score += 10;
        
        // Education bonus
        if (candidate.education && candidate.education.length > 0) {
          const degree = candidate.education[0].degree || '';
          if (degree.includes('Bachelor')) score += 5;
          if (degree.includes('Master') || degree.includes('PhD')) score += 10;
        }
        
        return score > 90;
      } 
    },
    { 
      id: 2, 
      name: 'Recently Applied', 
      active: false, 
      icon: '🕒', 
      filter: (candidate) => {
        if (!candidate.appliedDate) return false;
        const appliedDate = new Date(candidate.appliedDate);
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        return appliedDate > oneWeekAgo;
      } 
    },
    { 
      id: 3, 
      name: 'High Experience', 
      active: false, 
      icon: '⭐', 
      filter: (candidate) => candidate.experience >= 5 
    },
    { 
      id: 4, 
      name: 'Immediate Start', 
      active: false, 
      icon: '⚡', 
      filter: (candidate) => {
        if (!candidate.noticePeriod) return false;
        return candidate.noticePeriod.toLowerCase().includes('immediate') || 
               candidate.noticePeriod.toLowerCase().includes('0 days');
      } 
    },
    { 
      id: 5, 
      name: 'Remote Candidates', 
      active: false, 
      icon: '🏠', 
      filter: (candidate) => {
        if (candidate.employmentType) {
          return candidate.employmentType.toLowerCase().includes('remote');
        }
        return false;
      } 
    },
    { 
      id: 6, 
      name: 'Strong Skills Match', 
      active: false, 
      icon: '🔧', 
      filter: (candidate) => {
        if (!candidate.keySkills) return false;
        // Define desired skills for your roles
        const desiredSkills = ['JavaScript', 'React', 'Node.js', 'Python', 'AWS'];
        const matchingSkills = candidate.keySkills.filter(skill => 
          desiredSkills.includes(skill)
        );
        return matchingSkills.length >= 3;
      } 
    },
    { 
      id: 7, 
      name: 'High Education', 
      active: false, 
      icon: '🎓', 
      filter: (candidate) => {
        if (!candidate.education || candidate.education.length === 0) return false;
        const degree = candidate.education[0].degree || '';
        return degree.includes('Master') || degree.includes('PhD');
      } 
    },
    { 
      id: 8, 
      name: 'Shortlisted', 
      active: false, 
      icon: '✅', 
      filter: (candidate) => candidate.status === 'Shortlisted' 
    },
    { 
      id: 9, 
      name: 'Interview Scheduled', 
      active: false, 
      icon: '📅', 
      filter: (candidate) => candidate.status === 'Interview Scheduled' 
    }
  ];
// Enhanced SearchBar with floating effect
const SearchBar = ({ onSearch, placeholder = "Search candidates..." }) => {
  const { theme } = useSelector((state) => state.ui);
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(query);
  };
  
  return (
    <motion.form 
      onSubmit={handleSubmit} 
      className="relative"
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
    >
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
      <motion.input
        type="text"
        placeholder={placeholder}
        className={`pl-10 pr-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-64 transition-all ${
          theme === 'dark' 
            ? 'bg-gray-800/60 border-gray-700 text-white placeholder-gray-400' 
            : 'bg-white/80 border-gray-300 text-gray-900'
        } ${isFocused ? 'shadow-lg' : 'shadow-md'}`}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        whileFocus={{ scale: 1.02 }}
      />
    </motion.form>
  );
};

// Enhanced Pagination Component
// Enhanced Pagination Component with fixed arrow buttons
const Pagination = ({ 
  currentPage, 
  totalPages, 
  onPageChange, 
  totalItems, 
  itemsPerPage,
  onItemsPerPageChange 
}) => {
  const { theme } = useSelector((state) => state.ui);
  
  const pageNumbers = [];
  const maxVisiblePages = 5;
  
  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
  
  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }
  
  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }
  
  const itemsPerPageOptions = [6, 12, 24, 48];
  
  return (
    <div className={`flex flex-col sm:flex-row justify-between items-center gap-4 p-4 border-t ${
      theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
    }`}>
      {/* Items per page selector */}
      <div className="flex items-center gap-2">
        <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
          Show:
        </span>
        <select
          value={itemsPerPage}
          onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
          className={`text-sm border rounded-lg px-2 py-1 ${
            theme === 'dark' 
              ? 'bg-gray-700 border-gray-600 text-white' 
              : 'bg-white border-gray-300 text-gray-700'
          }`}
        >
          {itemsPerPageOptions.map(option => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
          per page
        </span>
      </div>
      
      {/* Page info */}
      <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
        Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} candidates
      </div>
      
      {/* Pagination controls */}
      <div className="flex items-center gap-1">
        {/* First Page */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className={`p-2 rounded-lg flex items-center justify-center ${
            currentPage === 1
              ? theme === 'dark' 
                ? 'text-gray-600 cursor-not-allowed' 
                : 'text-gray-400 cursor-not-allowed'
              : theme === 'dark'
                ? 'text-gray-300 hover:bg-gray-700'
                : 'text-gray-600 hover:bg-gray-100'
          }`}
          title="First Page"
        >
          <div className="flex items-center">
            <ChevronLeft className="h-4 w-4" />
            <ChevronLeft className="h-4 w-4 -ml-2" />
          </div>
        </motion.button>
        
        {/* Previous Page */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`p-2 rounded-lg ${
            currentPage === 1
              ? theme === 'dark' 
                ? 'text-gray-600 cursor-not-allowed' 
                : 'text-gray-400 cursor-not-allowed'
              : theme === 'dark'
                ? 'text-gray-300 hover:bg-gray-700'
                : 'text-gray-600 hover:bg-gray-100'
          }`}
          title="Previous Page"
        >
          <ChevronLeft className="h-4 w-4" />
        </motion.button>
        
        {/* Page Numbers */}
        {pageNumbers.map(page => (
          <motion.button
            key={page}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onPageChange(page)}
            className={`px-3 py-1 rounded-lg text-sm font-medium min-w-[2.5rem] ${
              currentPage === page
                ? theme === 'dark'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-blue-600 text-white shadow-lg'
                : theme === 'dark'
                  ? 'text-gray-300 hover:bg-gray-700'
                  : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {page}
          </motion.button>
        ))}
        
        {/* Next Page */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`p-2 rounded-lg ${
            currentPage === totalPages
              ? theme === 'dark' 
                ? 'text-gray-600 cursor-not-allowed' 
                : 'text-gray-400 cursor-not-allowed'
              : theme === 'dark'
                ? 'text-gray-300 hover:bg-gray-700'
                : 'text-gray-600 hover:bg-gray-100'
          }`}
          title="Next Page"
        >
          <ChevronRight className="h-4 w-4" />
        </motion.button>
        
        {/* Last Page */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          className={`p-2 rounded-lg flex items-center justify-center ${
            currentPage === totalPages
              ? theme === 'dark' 
                ? 'text-gray-600 cursor-not-allowed' 
                : 'text-gray-400 cursor-not-allowed'
              : theme === 'dark'
                ? 'text-gray-300 hover:bg-gray-700'
                : 'text-gray-600 hover:bg-gray-100'
          }`}
          title="Last Page"
        >
          <div className="flex items-center">
            <ChevronRight className="h-4 w-4" />
            <ChevronRight className="h-4 w-4 -ml-2" />
          </div>
        </motion.button>
      </div>
    </div>
  );
};

// Enhanced AI Recommendations section with pagination
const AIRecommendationsSection = ({ 
  candidates, 
  filteredCandidates, 
  activeTab, 
  sortBy, 
  viewMode,
  expandedCandidate,
  onToggleCandidate,
  onBookmark,
  onScheduleInterview,
  onContact,
  onTabChange,
  onSortChange,
  onViewModeChange,
  onSearch,
  smartFilters 
}) => {
  const { theme } = useSelector((state) => state.ui);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6);
  
  // Filter candidates based on smart filters and active tab
  const filteredCandidatesWithSmartFilters = useMemo(() => {
    let result = [...filteredCandidates];
    
    // Apply smart filters
    const activeFilters = smartFilters.filter(filter => filter.active);
    if (activeFilters.length > 0) {
      result = result.filter(candidate => 
        activeFilters.every(filter => {
          try {
            return filter.filter(candidate);
          } catch (error) {
            console.error("Filter error:", error);
            return true;
          }
        })
      );
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'match':
        result.sort((a, b) => {
          const calculateScore = (candidate) => {
            if (!candidate) return 70;
            let score = 20;
            if (candidate.experience > 5) score += 10;
            if (candidate.experience > 10) score += 5;
            if (candidate.keySkills && candidate.keySkills.length >= 4) score += 10;
            if (candidate.technicalSkills && candidate.technicalSkills.length >= 3) score += 10;
            if (candidate.education && candidate.education.length > 0) {
              const degree = candidate.education[0].degree || '';
              if (degree.includes('Bachelor')) score += 5;
              if (degree.includes('Master') || degree.includes('PhD')) score += 10;
            }
            return Math.min(score, 98);
          };
          return calculateScore(b) - calculateScore(a);
        });
        break;
      case 'recent':
        result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        break;
      case 'experience':
        result.sort((a, b) => (b.experience || 0) - (a.experience || 0));
        break;
      case 'rating':
        result.sort((a, b) => (b.starRating || 0) - (a.starRating || 0));
        break;
      default:
        break;
    }
    
    return result;
  }, [filteredCandidates, smartFilters, sortBy]);
  
  // Calculate paginated data
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return {
      candidates: filteredCandidatesWithSmartFilters.slice(startIndex, endIndex),
      totalItems: filteredCandidatesWithSmartFilters.length,
      totalPages: Math.ceil(filteredCandidatesWithSmartFilters.length / itemsPerPage),
      currentPage,
      hasNextPage: endIndex < filteredCandidatesWithSmartFilters.length,
      hasPrevPage: startIndex > 0
    };
  }, [filteredCandidatesWithSmartFilters, currentPage, itemsPerPage]);
  
  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, sortBy, smartFilters, filteredCandidatesWithSmartFilters.length]);
  
  const tabs = [
    { id: 'all', label: 'All Candidates', count: candidates.length },
    { 
      id: 'applied', 
      label: 'New Candidates', 
      count: candidates.filter(c => c.status && c.status.toLowerCase() === 'applied').length 
    },
    { 
      id: 'shortlisted', 
      label: 'Shortlisted', 
      count: candidates.filter(c => c.status && c.status.toLowerCase() === 'shortlisted').length 
    },
    { 
      id: 'hired', 
      label: 'Hired', 
      count: candidates.filter(c => c.status && c.status.toLowerCase() === 'hired').length 
    },
    { 
      id: 'interview scheduled', 
      label: 'Interview Scheduled', 
      count: candidates.filter(c => c.status && c.status.toLowerCase() === 'interview scheduled').length 
    }
  ];

  // Fixed handleTabChange function
const handleTabChange = (tabId) => {
  setActiveTab(tabId);
  if (tabId === 'all') {
    dispatch(clearFilters());
  } else {
    // Handle case-insensitive status matching
    const statusMap = {
      'applied': 'Applied',
      'shortlisted': 'Shortlisted', 
      'hired': 'Hired',
      'interview scheduled': 'Interview Scheduled',
      'pending': 'Pending',
      'rejected': 'Rejected'
    };
    
    const statusValue = statusMap[tabId] || tabId;
    dispatch(updateFilters({ status: [statusValue] }));
  }
};
  
  const sortOptions = [
    { value: 'match', label: 'Best Match' },
    { value: 'recent', label: 'Most Recent' },
    { value: 'experience', label: 'Experience' },
    { value: 'rating', label: 'Rating' }
  ];
  
  return (
    <GlassCard>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-purple-600" />
          <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
            AI Recommendations
          </h2>
          <Badge variant="primary">
            {paginatedData.totalItems} candidates
            {paginatedData.totalPages > 1 && ` • Page ${currentPage}/${paginatedData.totalPages}`}
          </Badge>
        </div>
        
        <div className="flex items-center gap-3">
          <SearchBar 
            onSearch={onSearch} 
            placeholder={`Search ${filteredCandidatesWithSmartFilters.length} candidates...`}
          />
          
          <div className={`flex p-1 rounded-lg ${
            theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
          }`}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onViewModeChange('grid')}
              className={`p-2 rounded-md flex items-center ${
                viewMode === 'grid' 
                  ? theme === 'dark' ? 'bg-gray-600 text-white' : 'bg-white shadow-sm text-gray-800'
                  : theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}
            >
              <Grid className="h-4 w-4 mr-1" />
              Grid
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onViewModeChange('list')}
              className={`p-2 rounded-md flex items-center ${
                viewMode === 'list' 
                  ? theme === 'dark' ? 'bg-gray-600 text-white' : 'bg-white shadow-sm text-gray-800'
                  : theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}
            >
              <List className="h-4 w-4 mr-1" />
              List
            </motion.button>
          </div>
          
          <div className="w-36">
            <CustomSelect 
              options={sortOptions} 
              value={sortBy}
              onChange={onSortChange}
            />
          </div>
        </div>
      </div>
      
      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={onTabChange} />
      
      <motion.div 
        layout 
        className={viewMode === 'grid' ? "grid grid-cols-1 lg:grid-cols-2 gap-6" : "space-y-4"}
      >
        <AnimatePresence>
          {paginatedData.candidates.length > 0 ? (
            paginatedData.candidates.map((candidate) => (
              <CandidateCard 
                key={candidate._id}
                candidate={candidate}
                expanded={expandedCandidate === candidate._id}
                onToggle={() => onToggleCandidate(candidate._id)}
                onBookmark={onBookmark}
                viewMode={viewMode}
                onScheduleInterview={onScheduleInterview}
                onContact={onContact}
              />
            ))
          ) : (
            <motion.div
              key="recruiter-empty-candidates"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`text-center py-10 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'} col-span-2`}
            >
              <Users className="h-16 w-16 mx-auto mb-4 text-gray-400" />
              <p className="text-lg mb-2">No candidates found</p>
              <p className="text-sm mb-4">Try adjusting your filters or search terms</p>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`px-4 py-2 rounded-lg ${
                  theme === 'dark' 
                    ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
                onClick={() => {
                  onTabChange('all');
                }}
              >
                Show All Candidates
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      
      {/* Pagination */}
      {paginatedData.totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={paginatedData.totalPages}
          onPageChange={setCurrentPage}
          totalItems={paginatedData.totalItems}
          itemsPerPage={itemsPerPage}
          onItemsPerPageChange={(newItemsPerPage) => {
            setItemsPerPage(newItemsPerPage);
            setCurrentPage(1); // Reset to first page when changing items per page
          }}
        />
      )}
    </GlassCard>
  );
};
  const [expandedCandidate, setExpandedCandidate] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [sortBy, setSortBy] = useState('match');
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [bookmarks, setBookmarks] = useState(new Set());
  const [smartFilters, setSmartFilters] = useState(initialSmartFilters);
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [showAnalytics, setShowAnalytics] = useState(false);

  // Fetch candidates and interviews on component mount
  useEffect(() => {
    dispatch(fetchCandidates());
    dispatch(fetchInterviews());
  }, [dispatch]);

  // Handler functions
  const handleQuickAction = useCallback((action) => {
    switch(action) {
      case 'candidates':
        navigate('/candidates');
        break;
      case 'interviews':
        navigate('/interviews');
        break;
      case 'reports':
        navigate('/reports');
        break;
      case 'settings':
        navigate('/settings');
        break;
      default:
        console.log('Quick action:', action);
    }
  }, [navigate]); // Add navigate to dependencies array

  const recruiterStats = [
    { title: 'Total Candidates', value: candidates.length.toString(), trend: '+12% this month', icon: Users, color: 'blue' },
    { title: 'AI Matches', value: filteredCandidates.length.toString(), trend: '+23% this month', icon: Brain, color: 'purple' },
    { title: 'Interviews', value: interviews.length.toString(), trend: '+8% this month', icon: Target, color: 'green' },
    { title: 'Hire Rate', value: '24%', trend: '+4% this month', icon: TrendingUp, color: 'amber' }
  ];

 const tabs = [
  { id: 'all', label: 'All Candidates', count: candidates.length },
  { 
    id: 'applied', 
    label: 'New Candidates', 
    count: candidates.filter(c => c.status && c.status.toLowerCase() === 'applied').length 
  },
  { 
    id: 'shortlisted', 
    label: 'Shortlisted', 
    count: candidates.filter(c => c.status && c.status.toLowerCase() === 'shortlisted').length 
  },
  { 
    id: 'hired', 
    label: 'Hired', 
    count: candidates.filter(c => c.status && c.status.toLowerCase() === 'hired').length 
  },
  { 
    id: 'interview scheduled', 
    label: 'Interview Scheduled', 
    count: candidates.filter(c => c.status && c.status.toLowerCase() === 'interview scheduled').length 
  }
];

  const sortOptions = [
    { value: 'match', label: 'Best Match' },
    { value: 'recent', label: 'Most Recent' },
    { value: 'experience', label: 'Experience' },
    { value: 'rating', label: 'Rating' }
  ];
  
  const toggleCandidate = (id) => {
    setExpandedCandidate(expandedCandidate === id ? null : id);
  };

  const toggleFilter = (id) => {
    setSmartFilters(prev => prev.map(filter => 
      filter.id === id ? { ...filter, active: !filter.active } : filter
    ));
  };

  const handleBookmark = (id, isBookmarked) => {
    const newBookmarks = new Set(bookmarks);
    if (isBookmarked) {
      newBookmarks.add(id);
    } else {
      newBookmarks.delete(id);
    }
    setBookmarks(newBookmarks);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    dispatch(searchCandidates(query));
  };

const handleTabChange = (tabId) => {
  setActiveTab(tabId);
  if (tabId === 'all') {
    dispatch(clearFilters());
  } else {
    // Handle case-insensitive status matching
    const statusMap = {
      'applied': 'Applied',
      'shortlisted': 'Shortlisted', 
      'hired': 'Hired',
      'interview scheduled': 'Interview Scheduled',
      'pending': 'Pending',
      'rejected': 'Rejected'
    };
    
    const statusValue = statusMap[tabId] || tabId;
    dispatch(updateFilters({ status: [statusValue] }));
  }
};

  // In RecruiterDashboard component, modify the handleScheduleInterview function
  const handleScheduleInterview = (candidate) => {
    // Only allow scheduling for shortlisted candidates
    if (candidate.status === 'Shortlisted') {
      setSelectedCandidate(candidate);
      setShowInterviewModal(true);
    } else {
      alert('Only shortlisted candidates can be scheduled for interviews');
    }
  };

  const handleInterviewSubmit = (interviewData) => {
    // Convert the data structure to match what your backend expects
    const formattedInterviewData = {
      candidate: interviewData.candidateId,
      interviewer: interviewData.interviewer,
      date: interviewData.date,
      mode: interviewData.mode,
      interviewType: interviewData.interviewType,
      status: 'scheduled'
    };
    
    // Dispatch action to add interview
    dispatch(addInterview(formattedInterviewData));
    
    // Update candidate status to Interview Scheduled
    dispatch(updateCandidateStatusThunk({ 
      id: interviewData.candidateId, 
      status: 'Interview Scheduled' 
    }));
  };
  
  const handleContact = (candidate, method) => {
    setSelectedCandidateForContact(candidate);
    setContactMethod(method);
    setShowContactModal(true);
  };
  
  // Filter candidates based on smart filters
  const filteredCandidatesWithSmartFilters = useMemo(() => {
    let result = [...filteredCandidates];
    
    // Apply smart filters
    const activeFilters = smartFilters.filter(filter => filter.active);
    if (activeFilters.length > 0) {
      result = result.filter(candidate => 
        activeFilters.every(filter => {
          try {
            return filter.filter(candidate);
          } catch (error) {
            console.error("Filter error:", error);
            return true; // Don't filter out if there's an error
          }
        })
      );
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'match':
        // Calculate match score for sorting
        result.sort((a, b) => {
          const calculateScore = (candidate) => {
            if (!candidate) return 70;
            
            let score = 20; // Base score
            
            if (candidate.experience > 5) score += 10;
            if (candidate.experience > 10) score += 5;
            
            if (candidate.keySkills && candidate.keySkills.length >= 4) score += 10;
            if (candidate.technicalSkills && candidate.technicalSkills.length >= 3) score += 10;
            
            if (candidate.education && candidate.education.length > 0) {
              const degree = candidate.education[0].degree || '';
              if (degree.includes('Bachelor')) score += 5;
              if (degree.includes('Master') || degree.includes('PhD')) score += 10;
            }
            
            return Math.min(score, 98);
          };
          
          return calculateScore(b) - calculateScore(a);
        });
        break;
      case 'recent':
        // Sort by creation date (newest first)
        result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        break;
      case 'experience':
        result.sort((a, b) => (b.experience || 0) - (a.experience || 0));
        break;
      case 'rating':
        result.sort((a, b) => (b.starRating || 0) - (a.starRating || 0));
        break;
      default:
        break;
    }
    
    return result;
  }, [filteredCandidates, smartFilters, sortBy]);

  if (isLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        theme === 'dark' 
          ? 'bg-gradient-to-br from-[#0B0E11] to-[#111418] text-white' 
          : 'bg-gradient-to-br from-slate-50 to-blue-50 text-gray-900'
      }`}>
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"
          ></motion.div>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-4"
          >
            Loading candidates...
          </motion.p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        theme === 'dark' 
          ? 'bg-gradient-to-br from-[#0B0E11] to-[#111418] text-white' 
          : 'bg-gradient-to-br from-slate-50 to-blue-50 text-gray-900'
      }`}>
        <div className="text-center">
          <div className="text-red-500 text-2xl mb-4">Error</div>
          <p>{error}</p>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
            onClick={() => dispatch(fetchCandidates())}
          >
            Try Again
          </motion.button>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`min-h-screen transition-colors duration-500 ${
        theme === 'dark' 
            ? 'bg-gradient-to-br from-[#0B0E11] to-[#111418] text-white'
            : 'bg-gradient-to-br from-slate-50 to-blue-50 text-gray-900'
      } p-6`}
    >
      <div className="space-y-8 max-w-[1500px] mx-auto">
        {/* Enhanced Header */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex items-center justify-between"
        >
          <div>
            <motion.h1 
              variants={itemVariants}
              className="font-bold text-3xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
            >
              HireFlow Recruiter
            </motion.h1>
            <motion.p 
              variants={itemVariants}
              className={theme === 'dark' ? 'text-gray-400 mt-1' : 'text-gray-500 mt-1'}
            >
              AI-powered candidate discovery and matching
            </motion.p>
          </div>
        </motion.div>

        {/* Enhanced Stats Cards */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {recruiterStats.map((stat, index) => (
            <StatsCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              color={stat.color}
              change={stat.trend}
              changeType="positive"
              darkMode={isDarkMode}
              onClick={stat.onClick}
            />
          ))}
        </motion.div>

        {/* Analytics Toggle */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex justify-center"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAnalytics(!showAnalytics)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
              theme === 'dark' 
                ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' 
                : 'bg-white hover:bg-gray-100 text-gray-700'
            } border ${
              theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
            } transition-colors`}
          >
            {showAnalytics ? (
              <>
                <Minus className="h-4 w-4" />
                <span>Hide Analytics</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                <span>Show Analytics</span>
              </>
            )}
          </motion.button>
        </motion.div>

        {/* Analytics Section */}
        <AnimatePresence>
          {showAnalytics && (
            <motion.div
              key="recruiter-analytics-container"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              <ExperienceDistributionChart />
              <SkillsRadarChart />
              <CandidatePerformanceChart />
              <RecruitmentPipeline />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* AI Recommendations */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-2"
          >
            <AIRecommendationsSection
              candidates={candidates}
              filteredCandidates={filteredCandidates}
              activeTab={activeTab}
              sortBy={sortBy}
              viewMode={viewMode}
              expandedCandidate={expandedCandidate}
              onToggleCandidate={toggleCandidate}
              onBookmark={handleBookmark}
              onScheduleInterview={handleScheduleInterview}
              onContact={handleContact}
              onTabChange={handleTabChange}
              onSortChange={setSortBy}
              onViewModeChange={setViewMode}
              onSearch={handleSearch}
              smartFilters={smartFilters}
            />
            
            {/* Add Kanban Board */}
            <div className="mt-6">
              <KanbanBoard />
            </div>
          </motion.div>

          {/* Sidebar */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            {/* Candidate Status Chart */}
            <CandidateStatusChart />
            
            {/* Smart Filters */}
            <GlassCard>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Filter className="h-5 w-5 text-blue-600" />
                  <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                    Smart Filters
                  </h2>
                </div>
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`text-sm ${theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-800'}`}
                  onClick={() => setSmartFilters(initialSmartFilters.map(filter => ({ ...filter, active: filter.id === 1 })))}
                >
                  Reset
                </motion.button>
              </div>
              <div className="space-y-3">
                <AnimatePresence>
                  {smartFilters.map((filter) => (
                    <motion.div
                      key={filter.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + filter.id * 0.1 }}
                      whileHover={{ x: 5 }}
                      className={`p-3 rounded-lg border transition-all cursor-pointer flex items-center justify-between ${
                        filter.active 
                          ? theme === 'dark'
                            ? 'border-blue-700 bg-blue-900'
                            : 'border-blue-300 bg-blue-50'
                          : theme === 'dark'
                            ? 'border-gray-700 hover:border-blue-700'
                            : 'border-gray-200 hover:border-blue-300'
                      }`}
                      onClick={() => toggleFilter(filter.id)}
                    >
                      <div className="flex items-center">
                        <span className="mr-2">{filter.icon}</span>
                        <span className={`text-sm font-medium ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                        }`}>{filter.name}</span>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        theme === 'dark'
                          ? 'bg-gray-700 text-gray-400'
                          : 'bg-gray-100 text-gray-700'
                      }`}>
                        {candidates.filter(filter.filter).length}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </GlassCard>

            {/* Upcoming Interviews */}
            {/* <UpcomingInterviews /> */}
            
            {/* Quick Actions */}
            <motion.div
              variants={itemVariants}
              className={`p-6 rounded-xl shadow-lg border ${
                isDarkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-white border-gray-200'
              }`}
            >
              <h2 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Quick Actions
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <QuickActionButton
                  icon={Users}
                  text="Candidates"
                  color="blue"
                  onClick={() => handleQuickAction('candidates')}
                />
                <QuickActionButton
                  icon={Calendar}
                  text="Interviews"
                  color="green"
                  onClick={() => handleQuickAction('interviews')}
                />
                <QuickActionButton
                  icon={BarChart3}
                  text="Reports"
                  color="amber"
                  onClick={() => handleQuickAction('reports')}
                />
                <QuickActionButton
                  icon={Settings}
                  text="Settings"
                  color="purple"
                  onClick={() => handleQuickAction('settings')}
                />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Interview Schedule Modal */}
      <InterviewScheduleModal
        candidate={selectedCandidate}
        isOpen={showInterviewModal}
        onClose={() => setShowInterviewModal(false)}
        onSchedule={handleInterviewSubmit}
      />

      {/* Contact Modal */}
      <ContactModal
        candidate={selectedCandidateForContact}
        method={contactMethod}
        isOpen={showContactModal}
        onClose={() => setShowContactModal(false)}
        onSchedule={(data) => {
          console.log("Contact scheduled:", data);
        }}
      />
    </motion.div>
  );
};

export default RecruiterDashboard;