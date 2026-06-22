import React from 'react';
import { motion } from 'framer-motion';

const HiringPipeline = ({ stats }) => {
  const pipelineStages = [
    { name: 'Applied', value: stats.total, color: '#6366F1' },     // Indigo
    { name: 'Reviewed', value: stats.total - stats.pending, color: '#3B82F6' }, // Blue
    { name: 'Shortlisted', value: stats.shortlisted, color: '#10B981' }, // Green
    { name: 'Interviewed', value: stats.interviewed, color: '#F59E0B' }, // Amber
    { name: 'Offered', value: stats.offered, color: '#8B5CF6' },   // Purple
    { name: 'Hired', value: stats.hired, color: '#14B8A6' },       // Teal
  ];

  const maxValue = Math.max(...pipelineStages.map(stage => stage.value), 1);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 shadow-2xl"
    >
      <h3 className="text-lg font-semibold text-white mb-6">Hiring Pipeline</h3>
      <div className="space-y-5">
        {pipelineStages.map((stage, index) => (
          <div key={index} className="flex items-center">
            {/* Stage Name */}
            <div className="w-28 text-sm text-gray-200">{stage.name}</div>

            {/* Progress Bar */}
            <div className="flex-1 mx-3">
              <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(stage.value / maxValue) * 100}%` }}
                  transition={{ duration: 1, delay: index * 0.15 }}
                  className="h-3 rounded-full shadow-lg"
                  style={{ backgroundColor: stage.color }}
                />
              </div>
            </div>

            {/* Value */}
            <div className="w-12 text-right text-sm text-gray-100">
              {stage.value}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default HiringPipeline;
