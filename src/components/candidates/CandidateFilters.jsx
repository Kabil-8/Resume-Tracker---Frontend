import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { 
  FunnelIcon, 
  XMarkIcon, 
  ChevronDownIcon, 
  ChevronUpIcon,
  AcademicCapIcon,
  BriefcaseIcon,
  DocumentTextIcon,
  GlobeAltIcon,
  CurrencyDollarIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { updateFilters, clearFilters, fetchCandidates } from '../../store/slices/candidateSlice';

const CandidateFilters = () => {
  const dispatch = useDispatch();
  const { filters, candidates, loading } = useSelector((state) => state.candidates);
  const [expandedSections, setExpandedSections] = useState({
    status: true,
    experience: true,
    skills: true,
    location: true,
    education: false,
    employment: false,
    salary: false,
    other: false
  });

  useEffect(() => {
    dispatch(fetchCandidates());
  }, [dispatch]);

  // ✅ Fixed status enums
  const allStatuses = [
    "Interview Scheduled",
    "Shortlisted",
    "Rejected",
    "On Hold",
    "Offered",
    "Hired",
    "Withdrawn"
  ];

  // Extract unique values for other filter options
  const allSkills = Array.from(new Set(candidates.flatMap(c => c.keySkills || [])));
  const allLocations = Array.from(new Set(candidates.map(c => c.location).filter(Boolean)));
  const allEducationLevels = Array.from(new Set(candidates.flatMap(c => 
    c.education ? c.education.map(edu => edu.degree) : []
  ).filter(Boolean)));
  const allInstitutions = Array.from(new Set(candidates.flatMap(c => 
    c.education ? c.education.map(edu => edu.institution) : []
  ).filter(Boolean)));
  const allEmploymentTypes = Array.from(new Set(candidates.map(c => c.employmentType).filter(Boolean)));
  const allNoticePeriods = ["Immediate", "15 days", "30 days", "60 days", "90 days", "More than 90 days"];
  const allLanguages = Array.from(new Set(candidates.flatMap(c => 
    c.languages ? c.languages.map(lang => lang.language) : []
  ).filter(Boolean)));
  const allCertifications = Array.from(new Set(candidates.flatMap(c => 
    c.certifications ? c.certifications.map(cert => cert.name) : []
  ).filter(Boolean)));

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleArrayFilterToggle = (filterType, value) => {
    const currentValues = filters[filterType] || [];
    const newValues = currentValues.some(v => v.toLowerCase() === value.toLowerCase())
      ? currentValues.filter(v => v.toLowerCase() !== value.toLowerCase())
      : [...currentValues, value];
    dispatch(updateFilters({ [filterType]: newValues }));
  };

  if (loading) {
    return <div className="text-gray-700 dark:text-gray-300 p-4">Loading filters...</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <FunnelIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Filters</h3>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => dispatch(clearFilters())}
          className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-sm hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors border border-red-200 dark:border-red-800"
        >
          <XMarkIcon className="w-4 h-4" />
        </motion.button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Search</label>
        <input
          type="text"
          value={filters.searchQuery || ''}
          onChange={(e) => dispatch(updateFilters({ searchQuery: e.target.value }))}
          placeholder="Search by name, email, or skills..."
          className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      {/* Status Filter */}
      <div className="mb-4 border-b border-gray-200 dark:border-gray-700 pb-4">
        <button 
          onClick={() => toggleSection('status')}
          className="flex items-center justify-between w-full text-left"
        >
          <div className="flex items-center space-x-2">
            <DocumentTextIcon className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
          </div>
          {expandedSections.status ? (
            <ChevronUpIcon className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronDownIcon className="w-4 h-4 text-gray-500" />
          )}
        </button>
        <AnimatePresence>
          {expandedSections.status && (
            <motion.div
              key="status-filter-content"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-2 space-y-2"
            >
              {allStatuses.map((status) => (
                <label key={status} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={(filters.status || []).some(s => s.toLowerCase() === status.toLowerCase())}
                    onChange={() => handleArrayFilterToggle('status', status)}
                    className="mr-2 rounded bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{status}</span>
                </label>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Experience Range */}
      <div className="mb-4 border-b border-gray-200 dark:border-gray-700 pb-4">
        <button 
          onClick={() => toggleSection('experience')}
          className="flex items-center justify-between w-full text-left"
        >
          <div className="flex items-center space-x-2">
            <BriefcaseIcon className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Experience: {filters.experienceRange?.[0] || 0} - {filters.experienceRange?.[1] || 20} years
            </label>
          </div>
          {expandedSections.experience ? (
            <ChevronUpIcon className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronDownIcon className="w-4 h-4 text-gray-500" />
          )}
        </button>
        <AnimatePresence>
          {expandedSections.experience && (
            <motion.div
              key="experience-filter-content"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-2 space-y-2"
            >
              <div className="space-y-2">
                <input
                  type="range"
                  min="0"
                  max="20"
                  value={filters.experienceRange?.[0] || 0}
                  onChange={(e) => dispatch(updateFilters({
                    experienceRange: [parseInt(e.target.value), filters.experienceRange?.[1] || 20]
                  }))}
                  className="w-full accent-indigo-600 dark:accent-indigo-500"
                />
                <input
                  type="range"
                  min="0"
                  max="20"
                  value={filters.experienceRange?.[1] || 20}
                  onChange={(e) => dispatch(updateFilters({
                    experienceRange: [filters.experienceRange?.[0] || 0, parseInt(e.target.value)]
                  }))}
                  className="w-full accent-indigo-600 dark:accent-indigo-500"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Skills Filter */}
      <div className="mb-4 border-b border-gray-200 dark:border-gray-700 pb-4">
        <button 
          onClick={() => toggleSection('skills')}
          className="flex items-center justify-between w-full text-left"
        >
          <div className="flex items-center space-x-2">
            <BriefcaseIcon className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Skills</label>
          </div>
          {expandedSections.skills ? (
            <ChevronUpIcon className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronDownIcon className="w-4 h-4 text-gray-500" />
          )}
        </button>
        <AnimatePresence>
          {expandedSections.skills && (
            <motion.div
              key="skills-filter-content"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-2"
            >
              <div className="flex flex-wrap gap-2">
                {allSkills.slice(0, 15).map((skill) => (
                  <motion.button
                    key={skill}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleArrayFilterToggle('skills', skill)}
                    className={`px-3 py-1 rounded-lg text-xs transition-colors border ${
                      (filters.skills || []).includes(skill)
                        ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {skill}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Location Filter */}
      <div className="mb-4 border-b border-gray-200 dark:border-gray-700 pb-4">
        <button 
          onClick={() => toggleSection('location')}
          className="flex items-center justify-between w-full text-left"
        >
          <div className="flex items-center space-x-2">
            <GlobeAltIcon className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Location</label>
          </div>
          {expandedSections.location ? (
            <ChevronUpIcon className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronDownIcon className="w-4 h-4 text-gray-500" />
          )}
        </button>
        <AnimatePresence>
          {expandedSections.location && (
            <motion.div
              key="location-filter-content"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-2"
            >
              <select
                value={filters.location || ''}
                onChange={(e) => dispatch(updateFilters({ location: e.target.value }))}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">All Locations</option>
                {allLocations.map((location) => (
                  <option key={location} value={location}>{location}</option>
                ))}
              </select>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default CandidateFilters;
