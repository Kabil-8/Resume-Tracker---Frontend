import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import {
  XMarkIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  DocumentTextIcon,
  AcademicCapIcon,
  BriefcaseIcon,
  ChevronRightIcon,
  UserIcon,
  BuildingOfficeIcon,
  GlobeAltIcon,
  CalendarIcon,
  StarIcon,
  ShieldCheckIcon,
  PencilSquareIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import {
  setSelectedCandidate,
  updateCandidateStatusThunk,
} from '../../store/slices/candidateSlice';
import { getCandidateById } from '../../api';
import ResumeViewerModal from './ResumeViewerModal';
import EditCandidateModal from './EditCandidateModal';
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
// Use this in both components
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

const actionButtonStyles = {
  schedule_interview: {
    light: "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100",
    dark: "bg-purple-500/20 text-purple-300 border-purple-500/30 hover:bg-purple-500/30"
  },
  shortlist: {
    light: "bg-green-50 text-green-700 border-green-200 hover:bg-green-100",
    dark: "bg-green-500/20 text-green-300 border-green-500/30 hover:bg-green-500/30"
  },
  hire: {
    light: "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100",
    dark: "bg-blue-500/20 text-blue-300 border-blue-500/30 hover:bg-blue-500/30"
  },
  reject: {
    light: "bg-red-50 text-red-700 border-red-200 hover:bg-red-100",
    dark: "bg-red-500/20 text-red-300 border-red-500/30 hover:bg-red-500/30"
  },
  hold: {
    light: "bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100",
    dark: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30 hover:bg-yellow-500/30"
  },
  reactivate: {
    light: "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100",
    dark: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/30"
  }
};

const CandidateProfile = ({ candidate }) => {
  const dispatch = useDispatch();
  const { selectedCandidate } = useSelector((state) => state.candidates);
  const { theme } = useSelector((state) => state.ui);
  const [showResumeViewer, setShowResumeViewer] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const handleClose = () => {
    dispatch(setSelectedCandidate(null));
  };

const handleStatusChange = (action) => {
  let newStatus;
  switch (action) {
    case "schedule_interview":
      newStatus = "Interview Scheduled";
      break;
    case "shortlist":
      newStatus = "Shortlisted";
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
    case "reactivate":
      newStatus = "Pending";
      break;
    default:
      return;
  }

  // Use selectedCandidate instead of candidate
  dispatch(updateCandidateStatusThunk({ 
    id: selectedCandidate._id || selectedCandidate.id, 
    status: newStatus 
  }));
};

  useEffect(() => {
    const fetchCandidate = async () => {
      if (selectedCandidate?._id) {
        try {
          const { data } = await getCandidateById(selectedCandidate._id);
          dispatch(setSelectedCandidate(data));
        } catch (err) {
          console.error("Failed to fetch candidate:", err);
        }
      }
    };
    fetchCandidate();
  }, [selectedCandidate?._id, dispatch]);

  if (!selectedCandidate) return null;

  return (
    <>
      <AnimatePresence>
        <div key="candidate-profile-panel" className="fixed inset-0 z-50 overflow-y-auto">
          {/* Backdrop — no blur so it doesn't affect child modals */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/50"
          />

        {/* Modal */}
        <div className="flex min-h-full items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={`w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col backdrop-blur-xl rounded-2xl border shadow-2xl ${
              theme === "dark"
                ? "bg-white/10 border-white/20"
                : "bg-white border-gray-200"
            }`}
          >
            {/* Header */}
            <div
              className={`flex items-start justify-between p-6 border-b ${
                theme === "dark" ? "border-white/20" : "border-gray-200"
              }`}
            >
              {/* Left: Avatar + Basic Info */}
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 overflow-hidden ring-2 ring-offset-2 ring-indigo-500/50">
                  {selectedCandidate.profileImage ? (
                    <img
                      src={selectedCandidate.profileImage}
                      alt={selectedCandidate.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white text-2xl font-bold">
                      {selectedCandidate.name?.charAt(0) || "?"}
                    </div>
                  )}
                </div>
                <div>
                  <h2
                    className={`text-2xl font-bold ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {selectedCandidate.name}
                  </h2>
                  <p className={theme === "dark" ? "text-gray-400" : "text-gray-600"}>
                    {selectedCandidate.role} • {selectedCandidate.experience} years of experience
                  </p>
                  <div className="flex items-center mt-1 text-sm">
                    <span className={theme === "dark" ? "text-gray-400" : "text-gray-500"}>
                      ID: {selectedCandidate.candidateId} • Applied: {new Date(selectedCandidate.appliedDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Status Badge + Close Button */}
              <div className="flex items-center gap-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                    selectedCandidate.status
                  )}`}
                >
                  {selectedCandidate.status
                    ? selectedCandidate.status.charAt(0).toUpperCase() +
                      selectedCandidate.status.slice(1)
                    : "Unknown"}
                </span>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleClose}
                  className={`p-2 rounded-lg transition-colors ${
                    theme === "dark"
                      ? "bg-white/10 hover:bg-white/20"
                      : "bg-gray-100 hover:bg-gray-200"
                  }`}
                >
                  <XMarkIcon
                    className={`w-5 h-5 ${
                      theme === "dark" ? "text-gray-300" : "text-gray-600"
                    }`}
                  />
                </motion.button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="overflow-y-auto flex-1">
              {/* Candidate Details */}
              <div className="p-6 space-y-6">
                {/* Contact */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-white/5 dark:to-indigo-500/5 p-4 rounded-xl">
                    <h3
                      className={`text-lg font-semibold mb-3 flex items-center ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}
                    >
                      <div className="w-6 h-6 bg-indigo-100 dark:bg-indigo-500/20 rounded-md flex items-center justify-center mr-2">
                        <EnvelopeIcon className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                      </div>
                      Contact Information
                    </h3>
                    <div className="space-y-3">
                      <p className="flex items-center gap-3 p-2 rounded-lg bg-white/50 dark:bg-white/5">
                        <EnvelopeIcon className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                        <span className="truncate">{selectedCandidate.email}</span>
                      </p>
                      <p className="flex items-center gap-3 p-2 rounded-lg bg-white/50 dark:bg-white/5">
                        <PhoneIcon className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                        {selectedCandidate.phone || "Not provided"}
                      </p>
                      {selectedCandidate.alternatePhone && (
                        <p className="flex items-center gap-3 p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <PhoneIcon className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                          {selectedCandidate.alternatePhone}
                        </p>
                      )}
                      <p className="flex items-center gap-3 p-2 rounded-lg bg-white/50 dark:bg-white/5">
                        <MapPinIcon className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                        {selectedCandidate.location || "Not provided"}
                      </p>
                      {selectedCandidate.address && (
                        <p className="flex items-center gap-3 p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <MapPinIcon className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                          {`${selectedCandidate.address.street || ''}, ${selectedCandidate.address.city || ''}, ${selectedCandidate.address.state || ''} ${selectedCandidate.address.zipCode || ''}, ${selectedCandidate.address.country || ''}`}
                        </p>
                      )}
                      <div className="flex gap-3 mt-3 flex-wrap">
                        {selectedCandidate.linkedIn && (
                          <a
                            href={selectedCandidate.linkedIn}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center text-sm text-indigo-600 dark:text-indigo-400 hover:underline px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/20"
                          >
                            LinkedIn
                          </a>
                        )}
                        {selectedCandidate.github && (
                          <a
                            href={selectedCandidate.github}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center text-sm text-indigo-600 dark:text-indigo-400 hover:underline px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/20"
                          >
                            GitHub
                          </a>
                        )}
                        {selectedCandidate.portfolio && (
                          <a
                            href={selectedCandidate.portfolio}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center text-sm text-indigo-600 dark:text-indigo-400 hover:underline px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/20"
                          >
                            Portfolio
                          </a>
                        )}
                        {selectedCandidate.socialMedia && (
                          <>
                            {selectedCandidate.socialMedia.twitter && (
                              <a
                                href={selectedCandidate.socialMedia.twitter}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center text-sm text-indigo-600 dark:text-indigo-400 hover:underline px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/20"
                              >
                                Twitter
                              </a>
                            )}
                            {selectedCandidate.socialMedia.facebook && (
                              <a
                                href={selectedCandidate.socialMedia.facebook}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center text-sm text-indigo-600 dark:text-indigo-400 hover:underline px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/20"
                              >
                                Facebook
                              </a>
                            )}
                            {selectedCandidate.socialMedia.instagram && (
                              <a
                                href={selectedCandidate.socialMedia.instagram}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center text-sm text-indigo-600 dark:text-indigo-400 hover:underline px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/20"
                              >
                                Instagram
                              </a>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Education */}
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-white/5 dark:to-cyan-500/5 p-4 rounded-xl">
                    <h3
                      className={`text-lg font-semibold mb-3 flex items-center ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}
                    >
                      <div className="w-6 h-6 bg-blue-100 dark:bg-blue-500/20 rounded-md flex items-center justify-center mr-2">
                        <AcademicCapIcon className="w-4 h-4 text-blue-500 dark:text-blue-400" />
                      </div>
                      Education
                    </h3>
                    {selectedCandidate.education && selectedCandidate.education.length > 0 ? (
                      <div className="space-y-3">
                        {selectedCandidate.education.map((edu, index) => (
                          <div key={index} className="p-2 rounded-lg bg-white/50 dark:bg-white/5">
                            <p className="font-medium">{edu.degree}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {edu.institution} {edu.location && `• ${edu.location}`}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-500">
                              {edu.passingYear && `Graduated: ${edu.passingYear}`}
                              {edu.grade && ` • Grade: ${edu.grade}`}
                            </p>
                            {edu.fieldOfStudy && (
                              <p className="text-sm text-gray-500 dark:text-gray-500">
                                Field: {edu.fieldOfStudy}
                              </p>
                            )}
                            {edu.description && (
                              <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                                {edu.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 dark:text-gray-400 italic">No education details provided</p>
                    )}
                  </div>

                  {/* Work Experience */}
                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-white/5 dark:to-amber-500/5 p-4 rounded-xl">
                    <h3
                      className={`text-lg font-semibold mb-3 flex items-center ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}
                    >
                      <div className="w-6 h-6 bg-amber-100 dark:bg-amber-500/20 rounded-md flex items-center justify-center mr-2">
                        <BriefcaseIcon className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                      </div>
                      Work Experience
                    </h3>
                    <div className="space-y-3">
                      <div className="p-2 rounded-lg bg-white/50 dark:bg-white/5">
                        <p className="font-medium">Current Position</p>
                        <p>{selectedCandidate.currentPosition || "Not specified"}</p>
                        <p>{selectedCandidate.currentCompany || "Not specified"}</p>
                      </div>
                      {selectedCandidate.workExperience && selectedCandidate.workExperience.length > 0 && (
                        <div className="p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <p className="font-medium">Work History</p>
                          <ul className="mt-1 space-y-3">
                            {selectedCandidate.workExperience.map((exp, i) => (
                              <li key={i} className="text-sm">
                                <div className="flex items-center">
                                  <ChevronRightIcon className="w-3 h-3 mr-1 text-amber-500" />
                                  <span className="font-medium">{exp.position}</span>
                                </div>
                                <div className="ml-4">
                                  <p>{exp.company} {exp.location && `• ${exp.location}`}</p>
                                  <p className="text-gray-500 dark:text-gray-400">
                                    {exp.startDate && new Date(exp.startDate).toLocaleDateString()} - 
                                    {exp.currentlyWorking ? " Present" : exp.endDate ? ` ${new Date(exp.endDate).toLocaleDateString()}` : " Not specified"}
                                  </p>
                                  {exp.description && (
                                    <p className="text-gray-500 dark:text-gray-400 mt-1">{exp.description}</p>
                                  )}
                                  {exp.skillsGained && exp.skillsGained.length > 0 && (
                                    <div className="mt-1">
                                      <span className="text-xs font-medium">Skills: </span>
                                      <span className="text-xs text-gray-500 dark:text-gray-400">
                                        {exp.skillsGained.join(", ")}
                                      </span>
                                    </div>
                                  )}
                                  {exp.achievements && exp.achievements.length > 0 && (
                                    <div className="mt-1">
                                      <span className="text-xs font-medium">Achievements: </span>
                                      <ul className="text-xs text-gray-500 dark:text-gray-400 list-disc list-inside">
                                        {exp.achievements.map((achievement, idx) => (
                                          <li key={idx}>{achievement}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {selectedCandidate.previousCompanies?.length > 0 && (
                        <div className="p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <p className="font-medium">Previous Companies</p>
                          <ul className="mt-1 space-y-1">
                            {selectedCandidate.previousCompanies.map((c, i) => (
                              <li key={i} className="flex items-center text-sm">
                                <ChevronRightIcon className="w-3 h-3 mr-1 text-amber-500" />
                                {c}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {selectedCandidate.noticePeriod && (
                        <div className="p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <p className="font-medium">Notice Period</p>
                          <p>{selectedCandidate.noticePeriod}</p>
                        </div>
                      )}
                      {selectedCandidate.totalExperience && (
                        <div className="p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <p className="font-medium">Total Experience</p>
                          <p>{selectedCandidate.totalExperience.years || 0} years, {selectedCandidate.totalExperience.months || 0} months</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-white/5 dark:to-emerald-500/5 p-4 rounded-xl">
                    <h3
                      className={`text-lg font-semibold mb-3 ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}
                    >
                      Skills & Expertise
                    </h3>
                    {selectedCandidate.keySkills?.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-medium mb-2">Key Skills:</h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedCandidate.keySkills.map((skill, idx) => (
                            <span
                              key={idx}
                              className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                                theme === "dark"
                                  ? "bg-emerald-500/20 text-emerald-300"
                                  : "bg-emerald-100 text-emerald-800"
                              }`}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {selectedCandidate.technicalSkills?.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-medium mb-2">Technical Skills:</h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedCandidate.technicalSkills.map((skill, idx) => (
                            <span
                              key={idx}
                              className={`px-3 py-1 rounded-full text-xs ${
                                theme === "dark"
                                  ? "bg-blue-500/20 text-blue-300"
                                  : "bg-blue-100 text-blue-800"
                              }`}
                            >
                              {skill.name} {skill.proficiency && `(${skill.proficiency})`}
                              {skill.yearsOfExperience && ` - ${skill.yearsOfExperience} yrs`}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {selectedCandidate.softSkills?.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-medium mb-2">Soft Skills:</h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedCandidate.softSkills.map((skill, idx) => (
                            <span
                              key={idx}
                              className={`px-2.5 py-1 rounded-full text-xs ${
                                theme === "dark"
                                  ? "bg-purple-500/20 text-purple-300"
                                  : "bg-purple-100 text-purple-800"
                              }`}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {selectedCandidate.tools?.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium mb-2">Tools:</h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedCandidate.tools.map((tool, idx) => (
                            <span
                              key={idx}
                              className={`px-2.5 py-1 rounded-full text-xs ${
                                theme === "dark"
                                  ? "bg-gray-500/20 text-gray-300"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Additional Sections */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Projects */}
                  {selectedCandidate.projects && selectedCandidate.projects.length > 0 && (
                    <div className="bg-gradient-to-br from-violet-50 to-fuchsia-50 dark:from-white/5 dark:to-violet-500/5 p-4 rounded-xl">
                      <h3
                        className={`text-lg font-semibold mb-3 ${
                          theme === "dark" ? "text-white" : "text-gray-900"
                        }`}
                      >
                        Projects
                      </h3>
                      <div className="space-y-3">
                        {selectedCandidate.projects.map((project, idx) => (
                          <div key={idx} className="p-3 rounded-lg bg-white/50 dark:bg-white/5">
                            <h4 className="font-medium">{project.name}</h4>
                            {project.description && (
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                {project.description}
                              </p>
                            )}
                            {project.technologies && project.technologies.length > 0 && (
                              <div className="mt-2">
                                <span className="text-xs font-medium">Technologies: </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  {project.technologies.join(", ")}
                                </span>
                              </div>
                            )}
                            {project.startDate && (
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                {new Date(project.startDate).toLocaleDateString()} - 
                                {project.endDate ? ` ${new Date(project.endDate).toLocaleDateString()}` : " Present"}
                              </p>
                            )}
                            {(project.url || project.githubUrl) && (
                              <div className="flex gap-2 mt-2">
                                {project.url && (
                                  <a
                                    href={project.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                                  >
                                    Live Demo
                                  </a>
                                )}
                                {project.githubUrl && (
                                  <a
                                    href={project.githubUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                                  >
                                    GitHub
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Certifications */}
                  {selectedCandidate.certifications && selectedCandidate.certifications.length > 0 && (
                    <div className="bg-gradient-to-br from-rose-50 to-pink-50 dark:from-white/5 dark:to-rose-500/5 p-4 rounded-xl">
                      <h3
                        className={`text-lg font-semibold mb-3 ${
                          theme === "dark" ? "text-white" : "text-gray-900"
                        }`}
                      >
                        Certifications
                      </h3>
                      <div className="space-y-3">
                        {selectedCandidate.certifications.map((cert, idx) => (
                          <div key={idx} className="p-3 rounded-lg bg-white/50 dark:bg-white/5">
                            <h4 className="font-medium">{cert.name}</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {cert.issuingOrganization}
                            </p>
                            {cert.issueDate && (
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Issued: {new Date(cert.issueDate).toLocaleDateString()}
                                {cert.expirationDate && ` • Expires: ${new Date(cert.expirationDate).toLocaleDateString()}`}
                              </p>
                            )}
                            {cert.credentialId && (
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                ID: {cert.credentialId}
                              </p>
                            )}
                            {cert.credentialUrl && (
                              <a
                                href={cert.credentialUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline block mt-1"
                              >
                                View Credential
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Languages */}
                  {selectedCandidate.languages && selectedCandidate.languages.length > 0 && (
                    <div className="bg-gradient-to-br from-cyan-50 to-sky-50 dark:from-white/5 dark:to-cyan-500/5 p-4 rounded-xl">
                      <h3
                        className={`text-lg font-semibold mb-3 ${
                          theme === "dark" ? "text-white" : "text-gray-900"
                        }`}
                      >
                        Languages
                      </h3>
                      <div className="flex flex-wrap gap-3">
                        {selectedCandidate.languages.map((lang, idx) => (
                          <div key={idx} className="p-3 rounded-lg bg-white/50 dark:bg-white/5">
                            <span className="font-medium">{lang.language}</span>
                            <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">
                              ({lang.proficiency})
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Application Details */}
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-white/5 dark:to-purple-500/5 p-4 rounded-xl">
                    <h3
                      className={`text-lg font-semibold mb-3 ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}
                    >
                      Application Details
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                        <span className="text-gray-600 dark:text-gray-400">Applied On</span>
                        <span>{new Date(selectedCandidate.appliedDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                        <span className="text-gray-600 dark:text-gray-400">Source</span>
                        <span>{selectedCandidate.source || "Not specified"}</span>
                      </div>
                      {selectedCandidate.referralName && (
                        <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <span className="text-gray-600 dark:text-gray-400">Referred by</span>
                          <span>{selectedCandidate.referralName}</span>
                        </div>
                      )}
                      {selectedCandidate.screeningScore && (
                        <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <span className="text-gray-600 dark:text-gray-400">Screening Score</span>
                          <span className="font-medium">{selectedCandidate.screeningScore}%</span>
                        </div>
                      )}
                      {selectedCandidate.assignedRecruiter && (
                        <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <span className="text-gray-600 dark:text-gray-400">Recruiter</span>
                          <span>{selectedCandidate.assignedRecruiter}</span>
                        </div>
                      )}
                      {selectedCandidate.recruiterNotes && (
                        <div className="p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <span className="text-gray-600 dark:text-gray-400">Recruiter Notes</span>
                          <p className="mt-1 text-sm">{selectedCandidate.recruiterNotes}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Salary & Preferences */}
                  <div className="bg-gradient-to-br from-rose-50 to-pink-50 dark:from-white/5 dark:to-rose-500/5 p-4 rounded-xl">
                    <h3
                      className={`text-lg font-semibold mb-3 ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}
                    >
                      Salary & Preferences
                    </h3>
                    <div className="space-y-3">
                      {selectedCandidate.expectedSalary && (
                        <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <span className="text-gray-600 dark:text-gray-400">Expected Salary</span>
                          <span className="font-medium">
                            {selectedCandidate.salaryCurrency || "₹"}{selectedCandidate.expectedSalary}
                          </span>
                        </div>
                      )}
                      {selectedCandidate.currentSalary && (
                        <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <span className="text-gray-600 dark:text-gray-400">Current Salary</span>
                          <span>
                            {selectedCandidate.salaryCurrency || "₹"}{selectedCandidate.currentSalary}
                          </span>
                        </div>
                      )}
                      {selectedCandidate.employmentType && (
                        <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <span className="text-gray-600 dark:text-gray-400">Employment Type</span>
                          <span>{selectedCandidate.employmentType}</span>
                        </div>
                      )}
                      {selectedCandidate.availability && (
                        <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <span className="text-gray-600 dark:text-gray-400">Availability</span>
                          <span>{selectedCandidate.availability}</span>
                        </div>
                      )}
                      {selectedCandidate.workAuthorization && (
                        <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <span className="text-gray-600 dark:text-gray-400">Work Authorization</span>
                          <span>{selectedCandidate.workAuthorization}</span>
                        </div>
                      )}
                      {selectedCandidate.remoteWorkPreference && (
                        <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <span className="text-gray-600 dark:text-gray-400">Remote Preference</span>
                          <span>{selectedCandidate.remoteWorkPreference}</span>
                        </div>
                      )}
                      {selectedCandidate.travelWillingness && (
                        <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <span className="text-gray-600 dark:text-gray-400">Travel Willingness</span>
                          <span>{selectedCandidate.travelWillingness}</span>
                        </div>
                      )}
                      {selectedCandidate.preferredLocation && selectedCandidate.preferredLocation.length > 0 && (
                        <div className="p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <span className="text-gray-600 dark:text-gray-400">Preferred Locations</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {selectedCandidate.preferredLocation.map((loc, idx) => (
                              <span key={idx} className="text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-500/20 text-gray-700 dark:text-gray-300">
                                {loc}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Interview Process */}
                  {selectedCandidate.interviewStages && selectedCandidate.interviewStages.length > 0 && (
                    <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-white/5 dark:to-orange-500/5 p-4 rounded-xl">
                      <h3
                        className={`text-lg font-semibold mb-3 ${
                          theme === "dark" ? "text-white" : "text-gray-900"
                        }`}
                      >
                        Interview Process
                      </h3>
                      <div className="space-y-4">
                        {selectedCandidate.interviewStages.map((stage, idx) => (
                          <div key={idx} className="p-3 rounded-lg bg-white/50 dark:bg-white/5">
                            <div className="flex justify-between items-start">
                              <h4 className="font-medium">{stage.stageName}</h4>
                              <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(stage.status)}`}>
                                {stage.status}
                              </span>
                            </div>
                            {stage.interviewer && (
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                Interviewer: {stage.interviewer.name} ({stage.interviewer.role})
                                {stage.interviewer.email && ` • ${stage.interviewer.email}`}
                              </p>
                            )}
                            {stage.scheduledDate && (
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Scheduled: {new Date(stage.scheduledDate).toLocaleString()}
                              </p>
                            )}
                            {stage.completedDate && (
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Completed: {new Date(stage.completedDate).toLocaleString()}
                              </p>
                            )}
                            {stage.interviewType && (
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Type: {stage.interviewType}
                              </p>
                            )}
                            {stage.rating && (
                              <div className="flex items-center mt-1">
                                <span className="text-sm text-gray-600 dark:text-gray-400 mr-2">Rating:</span>
                                <div className="flex">
                                  {[...Array(5)].map((_, i) => (
                                    <StarIcon
                                      key={i}
                                      className={`w-4 h-4 ${
                                        i < stage.rating
                                          ? "text-yellow-500 fill-yellow-500"
                                          : "text-gray-300"
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>
                            )}
                            {stage.feedback && (
                              <div className="mt-2">
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Feedback:</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">{stage.feedback}</p>
                              </div>
                            )}
                            {stage.notes && (
                              <div className="mt-2">
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Notes:</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">{stage.notes}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Offer Details */}
                  {selectedCandidate.offerDetails && (
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-white/5 dark:to-green-500/5 p-4 rounded-xl">
                      <h3
                        className={`text-lg font-semibold mb-3 ${
                          theme === "dark" ? "text-white" : "text-gray-900"
                        }`}
                      >
                        Offer Details
                      </h3>
                      <div className="space-y-3">
                        {selectedCandidate.offerDetails.offeredDate && (
                          <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                            <span className="text-gray-600 dark:text-gray-400">Offered Date</span>
                            <span>{new Date(selectedCandidate.offerDetails.offeredDate).toLocaleDateString()}</span>
                          </div>
                        )}
                        {selectedCandidate.offerDetails.offeredPosition && (
                          <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                            <span className="text-gray-600 dark:text-gray-400">Offered Position</span>
                            <span>{selectedCandidate.offerDetails.offeredPosition}</span>
                          </div>
                        )}
                        {selectedCandidate.offerDetails.offeredSalary && (
                          <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                            <span className="text-gray-600 dark:text-gray-400">Offered Salary</span>
                            <span className="font-medium">
                              {selectedCandidate.salaryCurrency || "₹"}{selectedCandidate.offerDetails.offeredSalary}
                            </span>
                          </div>
                        )}
                        {selectedCandidate.offerDetails.joiningDate && (
                          <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                            <span className="text-gray-600 dark:text-gray-400">Joining Date</span>
                            <span>{new Date(selectedCandidate.offerDetails.joiningDate).toLocaleDateString()}</span>
                          </div>
                        )}
                        <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <span className="text-gray-600 dark:text-gray-400">Offer Accepted</span>
                          <span>{selectedCandidate.offerDetails.offerAccepted ? "Yes" : "No"}</span>
                        </div>
                        {selectedCandidate.offerDetails.acceptanceDate && (
                          <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                            <span className="text-gray-600 dark:text-gray-400">Acceptance Date</span>
                            <span>{new Date(selectedCandidate.offerDetails.acceptanceDate).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Analytics & Tracking */}
                  <div className="bg-gradient-to-br from-gray-50 to-blue-gray-50 dark:from-white/5 dark:to-gray-500/5 p-4 rounded-xl">
                    <h3
                      className={`text-lg font-semibold mb-3 ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}
                    >
                      Analytics & Tracking
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-2 rounded-lg bg-white/50 dark:bg-white/5 text-center">
                        <p className="text-2xl font-bold">{selectedCandidate.profileViews || 0}</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Profile Views</p>
                      </div>
                      <div className="p-2 rounded-lg bg-white/50 dark:bg-white/5 text-center">
                        <p className="text-2xl font-bold">{selectedCandidate.emailOpens || 0}</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Email Opens</p>
                      </div>
                      {selectedCandidate.lastContactDate && (
                        <div className="col-span-2 p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <p className="text-sm text-gray-600 dark:text-gray-400">Last Contact</p>
                          <p className="text-sm">{new Date(selectedCandidate.lastContactDate).toLocaleDateString()}</p>
                        </div>
                      )}
                      {selectedCandidate.nextFollowUpDate && (
                        <div className="col-span-2 p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <p className="text-sm text-gray-600 dark:text-gray-400">Next Follow-up</p>
                          <p className="text-sm">{new Date(selectedCandidate.nextFollowUpDate).toLocaleDateString()}</p>
                        </div>
                      )}
                      {selectedCandidate.timeToHire && (
                        <div className="col-span-2 p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <p className="text-sm text-gray-600 dark:text-gray-400">Time to Hire</p>
                          <p className="text-sm">{selectedCandidate.timeToHire} days</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* GDPR & Privacy */}
                  {selectedCandidate.gdprConsent && (
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-white/5 dark:to-blue-500/5 p-4 rounded-xl">
                      <h3
                        className={`text-lg font-semibold mb-3 flex items-center ${
                          theme === "dark" ? "text-white" : "text-gray-900"
                        }`}
                      >
                        <ShieldCheckIcon className="w-5 h-5 mr-2" />
                        GDPR & Privacy
                      </h3>
                      <div className="space-y-3">
                        <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                          <span className="text-gray-600 dark:text-gray-400">GDPR Consent</span>
                          <span>{selectedCandidate.gdprConsent.given ? "Given" : "Not Given"}</span>
                        </div>
                        {selectedCandidate.gdprConsent.date && (
                          <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                            <span className="text-gray-600 dark:text-gray-400">Consent Date</span>
                            <span>{new Date(selectedCandidate.gdprConsent.date).toLocaleDateString()}</span>
                          </div>
                        )}
                        {selectedCandidate.gdprConsent.version && (
                          <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                            <span className="text-gray-600 dark:text-gray-400">Consent Version</span>
                            <span>{selectedCandidate.gdprConsent.version}</span>
                          </div>
                        )}
                        {selectedCandidate.dataRetentionDate && (
                          <div className="flex justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5">
                            <span className="text-gray-600 dark:text-gray-400">Data Retention Date</span>
                            <span>{new Date(selectedCandidate.dataRetentionDate).toLocaleDateString()}</span>
                          </div>
                        )}
                        {selectedCandidate.privacySettings && (
                          <div className="p-2 rounded-lg bg-white/50 dark:bg-white/5">
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Privacy Settings</p>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              <p>Share Profile: {selectedCandidate.privacySettings.shareProfile ? "Yes" : "No"}</p>
                              <p>Contact for Future Jobs: {selectedCandidate.privacySettings.contactForFutureJobs ? "Yes" : "No"}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Resume */}
                <div className="bg-gradient-to-br from-gray-50 to-blue-50 dark:from-white/5 dark:to-gray-500/5 p-4 rounded-xl">
                  <h3 className={`text-lg font-semibold mb-3 flex items-center gap-2 ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    <DocumentTextIcon className="w-5 h-5 text-indigo-500" />
                    Resume
                  </h3>
                  {selectedCandidate.resume ? (
                    <div className="flex flex-wrap gap-2">
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setShowResumeViewer(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-500/20"
                      >
                        <EyeIcon className="w-4 h-4" />
                        View Resume
                      </motion.button>
                      <motion.a
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        href={selectedCandidate.resume.replace(/^http:\/\/localhost:5000/, '')}
                        download
                        target="_blank"
                        rel="noreferrer"
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                          theme === 'dark'
                            ? 'border-white/20 text-gray-300 hover:bg-white/10'
                            : 'border-gray-300 text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <DocumentTextIcon className="w-4 h-4" />
                        Download
                      </motion.a>
                    </div>
                  ) : (
                    <p className={`text-sm italic ${
                      theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                    }`}>No resume uploaded yet.</p>
                  )}
                </div>

                {/* Cover Letter */}
                {selectedCandidate.coverLetter && (
                  <div className="bg-gradient-to-br from-gray-50 to-blue-gray-50 dark:from-white/5 dark:to-gray-500/5 p-4 rounded-xl">
                    <h3
                      className={`text-lg font-semibold mb-3 ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}
                    >
                      Cover Letter
                    </h3>
                    <div className="p-3 rounded-lg bg-white/50 dark:bg-white/5">
                      <p className="text-gray-600 dark:text-gray-400">{selectedCandidate.coverLetter}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className={`flex flex-wrap justify-between items-center gap-3 p-6 border-t ${
              theme === 'dark' ? 'border-white/10' : 'border-gray-200'
            }`}>
              {/* Edit button — always visible */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowEditModal(true)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                  theme === 'dark'
                    ? 'border-indigo-500/40 bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30'
                    : 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                }`}
              >
                <PencilSquareIcon className="w-4 h-4" />
                Edit Candidate
              </motion.button>

              {/* Status action buttons */}
              <div className="flex flex-wrap gap-2">
                {selectedCandidate.status?.toLowerCase() !== 'rejected' &&
                  selectedCandidate.status?.toLowerCase() !== 'hired' &&
                  selectedCandidate.status?.toLowerCase() !== 'withdrawn' &&
                  (statusFlow[selectedCandidate.status?.toLowerCase()] || ['reject']).map((action) => (
                    <motion.button
                      key={action}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleStatusChange(action)}
                      className={`px-5 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                        theme === 'dark'
                          ? actionButtonStyles[action]?.dark || 'bg-gray-500/20 text-gray-300 border-gray-500/30 hover:bg-gray-500/30'
                          : actionButtonStyles[action]?.light || 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {actionLabels[action]}
                    </motion.button>
                  ))}
              </div>
            </div>
          </motion.div>
        </div>
        </div>
      </AnimatePresence>

      {/* ── Resume Viewer Modal ── */}
      <ResumeViewerModal
        isOpen={showResumeViewer}
        onClose={() => setShowResumeViewer(false)}
        resumeUrl={selectedCandidate?.resume}
        candidateName={selectedCandidate?.name}
      />

      {/* ── Edit Candidate Modal ── */}
      <EditCandidateModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        candidate={selectedCandidate}
      />
    </>
  );
};

export default CandidateProfile;