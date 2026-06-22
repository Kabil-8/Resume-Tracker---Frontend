// KanbanCard.js
import React from 'react';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import {
  EnvelopeIcon,
  MapPinIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import { setSelectedCandidate } from '../../store/slices/candidateSlice';

const KanbanCard = ({ candidate, index }) => {
  const dispatch = useDispatch();
  const { theme } = useSelector((state) => state.ui);

  const handleDragStart = (e) => {
    e.dataTransfer.setData('candidateId', candidate._id);
    e.dataTransfer.effectAllowed = 'move';
    e.target.style.opacity = '0.5';
  };

  const handleDragEnd = (e) => {
    e.target.style.opacity = '1';
  };

  const handleViewProfile = () => {
    dispatch(setSelectedCandidate(candidate));
  };

  const getStatusBorderColor = () => {
    switch (candidate.status.toLowerCase()) {
      case 'applied':
        return 'border-indigo-300/40';
      case 'shortlisted':
        return 'border-green-300/40';
      case 'rejected':
        return 'border-red-300/40';
      case 'interview scheduled':
        return 'border-purple-300/40';
      case 'hired':
        return 'border-blue-300/40';
      case 'on hold':
        return 'border-yellow-300/40';
      case 'withdrawn':
        return 'border-gray-300/40';
      default:
        return 'border-gray-300/40';
    }
  };

  // Theme classes
  const cardBg =
    theme === 'dark'
      ? 'bg-gray-800/60 backdrop-blur-md'
      : 'bg-white/80 backdrop-blur-md';
  const textPrimary = theme === 'dark' ? 'text-white' : 'text-gray-900';
  const textSecondary = theme === 'dark' ? 'text-gray-300' : 'text-gray-600';
  const iconColor = theme === 'dark' ? 'text-gray-400' : 'text-gray-500';
  const skillTagColors =
    theme === 'dark'
      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
      : 'bg-indigo-50 text-indigo-700 border border-indigo-200';
  const moreSkillsBg =
    theme === 'dark'
      ? 'bg-gray-700/50 text-gray-300'
      : 'bg-gray-100 text-gray-600';
  const actionButtonColors =
    theme === 'dark'
      ? 'bg-gradient-to-r from-indigo-600/20 to-purple-600/20 text-indigo-300 hover:from-indigo-600/40 hover:to-purple-600/40 border border-indigo-600/30'
      : 'bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 hover:from-indigo-100 hover:to-purple-100 border border-indigo-200';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ scale: 1.03, y: -3 }}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`${cardBg} rounded-2xl border ${getStatusBorderColor()} p-4 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-xl transition-all`}
    >
      {/* Status badge */}
      <div className="flex justify-between items-start mb-3">
        <span
          className={`text-xs px-2.5 py-1 rounded-full font-medium shadow-sm ${getStatusBadgeColor(
            candidate.status
          )}`}
        >
          {candidate.status}
        </span>
      </div>

      {/* Header */}
      <div className="flex items-center space-x-3 mb-3">
        <div className="w-11 h-11 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 overflow-hidden flex-shrink-0 shadow-md">
          {candidate.avatar || candidate.profileImage ? (
            <img
              src={candidate.avatar || candidate.profileImage}
              alt={candidate.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white font-semibold text-sm">
              {candidate.name?.charAt(0) || '?'}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className={`font-semibold text-sm truncate ${textPrimary}`}>
            {candidate.name}
          </h4>
          <p className={`text-xs ${textSecondary}`}>
            {candidate.experience} years exp.
          </p>
        </div>
      </div>

      {/* Contact Info */}
      <div className="space-y-1 mb-3 text-xs">
        <div className={`flex items-center ${textSecondary}`}>
          <EnvelopeIcon
            className={`w-3.5 h-3.5 mr-2 flex-shrink-0 ${iconColor}`}
          />
          <span className="truncate">{candidate.email}</span>
        </div>
        <div className={`flex items-center ${textSecondary}`}>
          <MapPinIcon
            className={`w-3.5 h-3.5 mr-2 flex-shrink-0 ${iconColor}`}
          />
          <span className="truncate">{candidate.location}</span>
        </div>
      </div>

      {/* Skills + Button */}
      <div className="mt-3">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {candidate?.keySkills?.slice(0, 2).map((skill) => (
            <span
              key={skill}
              className={`px-2.5 py-1 rounded-full text-xs font-medium ${skillTagColors}`}
            >
              {skill}
            </span>
          ))}

          {candidate?.keySkills?.length > 2 && (
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${moreSkillsBg}`}
            >
              +{candidate.keySkills.length - 2}
            </span>
          )}
        </div>

        {/* View Profile Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleViewProfile}
          className={`w-full flex items-center justify-center px-3 py-2 rounded-lg text-xs font-medium transition-all ${actionButtonColors}`}
        >
          <EyeIcon className="w-3.5 h-3.5 mr-1" />
          View Profile
        </motion.button>
      </div>
    </motion.div>
  );
};

// Status badge styles
const getStatusBadgeColor = (status) => {
  switch (status.toLowerCase()) {
    case 'hired':
      return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-500/40';
    case 'shortlisted':
      return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-500/20 dark:text-green-400 dark:border-green-500/40';
    case 'rejected':
      return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/40';
       case 'applied':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-400 dark:border-indigo-500/40';
       case 'reactivate':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-400 dark:border-indigo-500/40';
    case 'interview scheduled':
      return 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-500/20 dark:text-purple-400 dark:border-purple-500/40';
      case 'withdrawn':
      return 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-500/20 dark:text-orange-400 dark:border-orange-500/40';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-500/20 dark:text-yellow-400 dark:border-yellow-500/40';
    case 'on hold':
      return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-500/20 dark:text-gray-400 dark:border-gray-500/40';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-500/20 dark:text-gray-400 dark:border-gray-500/40';
  }
};

export default KanbanCard;
