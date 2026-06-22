import React from 'react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom'; // Import this at the top
import { TrophyIcon, UserGroupIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import CandidateCard from '../components/candidates/CandidateCard';
import CandidateProfile from '../components/candidates/CandidateProfile';

const Shortlist = () => {
  const { theme } = useSelector((state) => state.ui);
  const { candidates } = useSelector((state) => state.candidates);
   const navigate = useNavigate(); // Initialize navigate

  const shortlistedCandidates = candidates.filter(
    (candidate) => candidate.status.toLowerCase() === 'shortlisted'
  );

  // Function to handle navigation back to candidates list
  const handleReviewCandidates = () => {
    // This would typically navigate to the candidates page
    console.log("Navigate to candidates page");
      navigate('/candidates'); // <-- This navigates to your candidates page
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className={`text-3xl font-bold bg-gradient-to-r ${
            theme === 'dark' 
              ? 'from-blue-600 to-purple-600' 
              : 'from-blue-600 to-purple-600'
          } bg-clip-text text-transparent flex items-center`}>
            <TrophyIcon className={`w-8 h-8 mr-3 ${
              theme === 'dark' ? 'text-yellow-400' : 'text-amber-500'
            }`} />
            Shortlisted Candidates
          </h1>
          <p className={`mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-700'}`}>
            {shortlistedCandidates.length} candidates shortlisted for further review
          </p>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-gradient-to-r backdrop-blur-xl rounded-2xl border p-6 shadow-xl ${
          theme === 'dark'
            ? 'from-green-500/20 to-emerald-500/20 border-green-500/30'
            : 'from-green-100 to-emerald-100 border-green-200'
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className={`text-xl font-semibold mb-2 ${
              theme === 'dark' ? 'text-green-200' : 'text-green-900'
            }`}>
              Shortlist Summary
            </h3>
            <p className={theme === 'dark' ? 'text-green-300/80' : 'text-green-800'}>
              These candidates have passed the initial screening and are ready for the next round
            </p>
          </div>
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            className={`w-16 h-16 rounded-xl flex items-center justify-center shadow-lg ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-green-500 to-emerald-600'
                : 'bg-gradient-to-r from-green-400 to-emerald-500'
            }`}
          >
            <UserGroupIcon className="w-8 h-8 text-white" />
          </motion.div>
        </div>
      </motion.div>

      {/* Candidates Grid */}
      {shortlistedCandidates.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {shortlistedCandidates.map((candidate, index) => (
            <motion.div
             key={candidate._id || candidate.id}

              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <CandidateCard candidate={candidate} />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`backdrop-blur-xl rounded-2xl border p-12 text-center shadow-xl ${
            theme === 'dark'
              ? 'bg-white/5 border-white/20'
              : 'bg-gray-50 border-gray-200'
          }`}
        >
          <TrophyIcon className={`w-16 h-16 mx-auto mb-4 ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`} />
          <h3 className={`text-xl font-semibold mb-2 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-800'
          }`}>
            No Shortlisted Candidates Yet
          </h3>
          <p className={`mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-700'}`}>
            Start reviewing candidates and shortlist the promising ones to see them here.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleReviewCandidates}
            className={`px-6 py-3 rounded-xl font-medium focus:outline-none focus:ring-2 transition-all flex items-center justify-center mx-auto ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 focus:ring-indigo-500/20'
                : 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 focus:ring-indigo-300'
            }`}
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            Review Candidates
          </motion.button>
        </motion.div>
      )}

      {/* Candidate Profile Modal */}
      <CandidateProfile />
    </div>
  );
};

export default Shortlist;