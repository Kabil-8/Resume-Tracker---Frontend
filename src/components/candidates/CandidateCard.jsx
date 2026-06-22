import React from 'react';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import {
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  DocumentTextIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import { setSelectedCandidate, updateCandidateStatusLocal, updateCandidateStatusThunk } from '../../store/slices/candidateSlice'; 

const CandidateCard = ({ candidate }) => {
  const dispatch = useDispatch();
  const { theme } = useSelector((state) => state.ui);

const getStatusColor = (status) => {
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
  // Status flow mapping: current status → available actions
// Use this in both components
const statusFlow = {
  "applied": ["shortlist", "reject", "hold"],
  "pending": ["shortlist", "reject", "hold"],
  "shortlisted": ["schedule_interview", "reject", "hold"],
  "interview scheduled": ["hire", "reject", "hold"],
  "on hold": ["reactivate", "reject", "schedule_interview"], // Combined approach
  "hired": ["reject"],
    // "withdrawn": ["reject"]
};

const actionLabels = {
  schedule_interview: "Schedule Interview",
  pending:"Pending",
  shortlist: "Shortlist",
  hire: "Hire",
  withdrawn:"Withdrawn",
  reactivate:"Reactivate",
  reject: "Reject",
  hold: "Hold"
};

  // ✅ Dispatch thunk (handles backend + redux)
const handleStatusChange = (action) => {
  let newStatus;
  switch(action) {
    case "schedule_interview":
      newStatus = "Interview Scheduled";
      break;
    case "shortlist":
      newStatus = "Shortlisted";
      break;
      case "reactivate":
  newStatus = "Pending";
  break;
    case "hire":
      newStatus = "Hired";
      break;
    case "reject":
      newStatus = "Rejected";
      break;
    case "hold":
      newStatus = "On Hold";
      break;
    default:
      return;
  }

  dispatch(updateCandidateStatusThunk({ 
    id: candidate._id || candidate.id, 
    status: newStatus 
  }));
};

const handleViewProfile = () => {
  dispatch(setSelectedCandidate(candidate)); // pass full object, not just id
};


  // ✅ UI
  const cardBg = theme === 'dark' ? 'bg-white/10 backdrop-blur-xl border-white/20' : 'bg-white border-gray-200';
  const shadow = theme === 'dark' ? 'shadow-2xl' : 'shadow-md';
  const textPrimary = theme === 'dark' ? 'text-white' : 'text-gray-900';
  const textSecondary = theme === 'dark' ? 'text-gray-400' : 'text-gray-600';
  const iconColor = theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600';
  const skillTagColors = theme === 'dark' ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' : 'bg-indigo-100 text-indigo-700 border-indigo-200';
  const actionsBg = theme === 'dark' ? 'bg-white/5 text-gray-300 border-white/20 hover:bg-white/10' : 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -5, scale: 1.02 }}
      transition={{ duration: 0.3, type: 'spring', stiffness: 300, damping: 20 }}
      className={`relative p-6 rounded-2xl border transition-all duration-300 ${cardBg} ${shadow} hover:shadow-lg group overflow-hidden`}
    >
      {theme === 'dark' && (
        <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
      )}

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className={`w-12 h-12 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 overflow-hidden border-2 ${theme === 'dark' ? 'border-white/30' : 'border-indigo-100'}`}
            >
              {candidate.avatar ? (
                <img src={candidate.avatar||candidate.profileImage} alt={candidate.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white font-bold">
                 {candidate?.name ? candidate.name.charAt(0) : "?"}

                </div>
              )}
            </motion.div>
            <div>
              <h3 className={`text-xl font-semibold ${textPrimary}`}>{candidate.name}</h3>
              <p className={`text-sm ${textSecondary}`}>{candidate.experience} years experience</p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(candidate.status)}`}>
           {candidate?.status
  ? candidate.status.charAt(0).toUpperCase() + candidate.status.slice(1)
  : "Pending"}

          </span>
        </div>

        {/* Contact Info */}
        <div className="space-y-2 mb-4">
          <div className={`flex items-center text-sm ${textSecondary}`}>
            <EnvelopeIcon className={`w-4 h-4 mr-2 ${iconColor}`} />
            <a href={`mailto:${candidate.email}`} className={`hover:underline ${textSecondary} hover:text-gray-900 dark:hover:text-white transition-colors`}>{candidate.email}</a>
          </div>
          <div className={`flex items-center text-sm ${textSecondary}`}>
            <PhoneIcon className={`w-4 h-4 mr-2 ${iconColor}`} />
            <a href={`tel:${candidate.phone}`} className={`hover:underline ${textSecondary} hover:text-gray-900 dark:hover:text-white transition-colors`}>{candidate.phone}</a>
          </div>
          <div className={`flex items-center text-sm ${textSecondary}`}>
            <MapPinIcon className={`w-4 h-4 mr-2 ${iconColor}`} />
            {candidate.location}
          </div>
        </div>

        {/* Skills */}
        <div className="mb-4">
          <p className={`text-sm mb-2 ${textSecondary}`}>Skills:</p>
          <div className="flex flex-wrap gap-2">
          {candidate?.keySkills?.slice(0, 3).map((skill, index) => (
  <span key={`${skill}-${index}`} className={`px-2 py-1 rounded-full text-xs border ${skillTagColors}`}>
    {skill}
  </span>
))}


          </div>
        </div>

{/* Education */}
<div className="mb-6">
  <p className={`text-sm ${textSecondary}`}>Education:</p>

  {Array.isArray(candidate?.education) && candidate.education.length > 0 ? (
    candidate.education.map((edu, index) => (
      <p key={index} className={`text-sm font-medium ${textPrimary}`}>
        {edu.degree || edu.qualification || "Degree"} ,{" "}
        {edu.institution || edu.university || "Institution"} (
        {edu.passingYear || edu.year || "Year"})
      </p>
    ))
  ) : candidate?.education && typeof candidate.education === "object" ? (
    <p className={`text-sm font-medium ${textPrimary}`}>
      {candidate.education.degree || candidate.education.qualification || "Degree"} ,{" "}
      {candidate.education.institution || candidate.education.university || "Institution"} (
      {candidate.education.passingYear || candidate.education.year || "Year"})
    </p>
  ) : candidate?.education ? (
    <p className={`text-sm font-medium ${textPrimary}`}>
      {candidate.education}
    </p>
  ) : (
    <p className={`text-sm font-medium ${textPrimary}`}>Not Provided</p>
  )}
</div>

{/* Action buttons */}
<div className="grid grid-cols-2 gap-2">
  {candidate.status?.toLowerCase() === "withdrawn" ? (
    // Only show View button for withdrawn candidates
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleViewProfile}
      className={`col-span-2 flex items-center justify-center w-full px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors ${theme === 'dark' ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/30' : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'}`}
    >
      <EyeIcon className="w-4 h-4 mr-1" />
      View
    </motion.button>
  ) : (
    // Show all action buttons for non-withdrawn candidates
    <>
      {(statusFlow[candidate.status?.toLowerCase()] || ["reject"]).map((action) => (
        <motion.button
          key={action}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleStatusChange(action)}
          className={`flex items-center justify-center w-full px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors ${
            action === "reject"
              ? theme === "dark"
                ? "bg-red-500/20 text-red-300 border-red-500/30 hover:bg-red-500/30"
                : "bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
              : action === "shortlist"
              ? theme === "dark"
                ? "bg-green-500/20 text-green-300 border-green-500/30 hover:bg-green-500/30"
                : "bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
              : action === "hire"
              ? theme === "dark"
                ? "bg-blue-500/20 text-blue-300 border-blue-500/30 hover:bg-blue-500/30"
                : "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
              : action === "schedule_interview"
              ? theme === "dark"
                ? "bg-purple-500/20 text-purple-300 border-purple-500/30 hover:bg-purple-500/30"
                : "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100"
              : action === "hold"
              ? theme === "dark"
                ? "bg-gray-500/20 text-gray-300 border-gray-500/30 hover:bg-gray-500/30"
                : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
              : action === "reactivate"
              ? theme === "dark"
                ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/30"
                : "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
              : ""
          }`}
        >
          {actionLabels[action]}
        </motion.button>
      ))}
      
      {/* View button for non-withdrawn candidates */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleViewProfile}
        className={`${(statusFlow[candidate.status?.toLowerCase()] || ["reject"]).length % 2 === 0 ? 'col-span-2' : ''} flex items-center justify-center w-full px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors ${theme === 'dark' ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/30' : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'}`}
      >
        <EyeIcon className="w-4 h-4 mr-1" />
        View
      </motion.button>
    </>
  )}
</div>
        {/* Resume Link */}
        <motion.a
          whileHover={{ scale: 1.01 }}
          href={candidate.resume}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-3 flex items-center justify-center w-full px-3 py-2 rounded-lg text-sm border transition-colors ${actionsBg}`}
        >
          <DocumentTextIcon className="w-4 h-4 mr-1" />
          Download Resume
        </motion.a>
      </div>
    </motion.div>
  );
};

export default CandidateCard;
