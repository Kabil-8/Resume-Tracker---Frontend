import React from 'react';
import { motion } from 'framer-motion';
import { TrophyIcon } from '@heroicons/react/24/outline';

const TeamPerformance = ({ data }) => {
  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white">Team Performance</h3>
        <TrophyIcon className="w-5 h-5 text-yellow-500" />
      </div>

      <div className="space-y-4">
        {data.map((member, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10 shadow-md hover:shadow-xl transition-all"
          >
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-bold">
                {member.name.charAt(0)}
              </div>
              <div className="ml-3">
                <h4 className="text-sm font-medium text-white">{member.name}</h4>
                <p className="text-xs text-gray-300">{member.interviews} interviews</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-sm font-medium text-white">{member.hires} hires</span>
              <p className="text-xs text-green-400">{member.conversion} conversion</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default TeamPerformance;
