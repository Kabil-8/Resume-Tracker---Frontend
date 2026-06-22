import React from 'react';
import { motion } from 'framer-motion';
import { ClockIcon } from '@heroicons/react/24/outline';

const UpcomingInterviews = ({ interviews }) => {
  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white">Upcoming Interviews</h3>
        <button className="text-sm text-indigo-400 hover:underline">
          View All
        </button>
      </div>

      <div className="space-y-4">
        {interviews.map((interview, index) => (
          <motion.div
            key={interview.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-start p-4 bg-white/5 rounded-xl border border-white/10 shadow-md hover:shadow-xl transition-all"
          >
            <div className="flex-shrink-0 p-3 bg-indigo-500/20 rounded-lg">
              <ClockIcon className="w-5 h-5 text-indigo-600" />
            </div>

            <div className="ml-4 flex-1">
              <h4 className="text-sm font-medium text-white">{interview.candidate}</h4>
              <p className="text-xs text-gray-300">{interview.position}</p>
              <div className="flex items-center mt-1">
                <span className="text-xs text-gray-400">
                  {interview.time} • {interview.date}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {interview.interviewers.map((interviewer, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 text-xs bg-indigo-100 text-indigo-700 rounded-full"
                  >
                    {interviewer}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default UpcomingInterviews;
