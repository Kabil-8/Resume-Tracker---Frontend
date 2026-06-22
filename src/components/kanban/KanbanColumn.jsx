// KanbanColumn.js
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import KanbanCard from './KanbanCard';

const KanbanColumn = ({ column, candidates, onDragEnd }) => {
  const { theme } = useSelector((state) => state.ui);
  const [visibleCount, setVisibleCount] = useState(2); // show 10 by default

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 10); // load 10 more each time
  };

  const visibleCandidates = candidates.slice(0, visibleCount);
  const hasMore = visibleCount < candidates.length;

  const getColumnColor = (color) => {
    if (theme === 'dark') {
      switch (color) {
        case 'blue':
          return 'from-blue-900/30 to-indigo-900/20 border-blue-700/40';
        case 'yellow':
          return 'from-amber-900/30 to-orange-900/20 border-amber-700/40';
        case 'green':
          return 'from-emerald-900/30 to-green-900/20 border-emerald-700/40';
        case 'purple':
          return 'from-purple-900/30 to-fuchsia-900/20 border-purple-700/40';
        case 'gray':
          return 'from-gray-800/30 to-slate-800/20 border-gray-700/40';
        case 'indigo':
          return 'from-indigo-900/30 to-blue-900/20 border-indigo-700/40';
        case 'red':
          return 'from-red-900/30 to-rose-900/20 border-red-700/40';
        case 'orange':
          return 'from-orange-900/30 to-amber-900/20 border-orange-700/40';
        default:
          return 'from-gray-800/30 to-slate-800/20 border-gray-700/40';
      }
    } else {
      switch (color) {
        case 'blue':
          return 'bg-blue-50/80 border-blue-200';
        case 'yellow':
          return 'bg-amber-50/80 border-amber-200';
        case 'green':
          return 'bg-emerald-50/80 border-emerald-200';
        case 'purple':
          return 'bg-purple-50/80 border-purple-200';
        case 'gray':
          return 'bg-gray-100/80 border-gray-200';
        case 'indigo':
          return 'bg-indigo-50/80 border-indigo-200';
        case 'red':
          return 'bg-red-50/80 border-red-200';
        case 'orange':
          return 'bg-orange-50/80 border-orange-200';
        default:
          return 'bg-gray-100/80 border-gray-200';
      }
    }
  };

  const getTitleColor = (color) => {
    if (theme === 'dark') {
      switch (color) {
        case 'blue':
          return 'text-blue-200';
        case 'yellow':
          return 'text-amber-200';
        case 'green':
          return 'text-emerald-200';
        case 'purple':
          return 'text-purple-200';
        case 'gray':
          return 'text-gray-200';
        case 'indigo':
          return 'text-indigo-200';
        case 'red':
          return 'text-red-200';
        case 'orange':
          return 'text-orange-200';
        default:
          return 'text-gray-200';
      }
    } else {
      switch (color) {
        case 'blue':
          return 'text-blue-700';
        case 'yellow':
          return 'text-amber-700';
        case 'green':
          return 'text-emerald-700';
        case 'purple':
          return 'text-purple-700';
        case 'gray':
          return 'text-gray-700';
        case 'indigo':
          return 'text-indigo-700';
        case 'red':
          return 'text-red-700';
        case 'orange':
          return 'text-orange-700';
        default:
          return 'text-gray-700';
      }
    }
  };

  const getCountBadgeColor = (color) => {
    if (theme === 'dark') {
      switch (color) {
        case 'blue':
          return 'bg-blue-700/40 text-blue-100';
        case 'yellow':
          return 'bg-amber-700/40 text-amber-100';
        case 'green':
          return 'bg-emerald-700/40 text-emerald-100';
        case 'purple':
          return 'bg-purple-700/40 text-purple-100';
        case 'gray':
          return 'bg-gray-700/40 text-gray-100';
        case 'indigo':
          return 'bg-indigo-700/40 text-indigo-100';
        case 'red':
          return 'bg-red-700/40 text-red-100';
        case 'orange':
          return 'bg-orange-700/40 text-orange-100';
        default:
          return 'bg-gray-700/40 text-gray-100';
      }
    } else {
      switch (color) {
        case 'blue':
          return 'bg-blue-200 text-blue-800';
        case 'yellow':
          return 'bg-amber-200 text-amber-800';
        case 'green':
          return 'bg-emerald-200 text-emerald-800';
        case 'purple':
          return 'bg-purple-200 text-purple-800';
        case 'gray':
          return 'bg-gray-200 text-gray-800';
        case 'indigo':
          return 'bg-indigo-200 text-indigo-800';
        case 'red':
          return 'bg-red-200 text-red-800';
        case 'orange':
          return 'bg-orange-200 text-orange-800';
        default:
          return 'bg-gray-200 text-gray-800';
      }
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const candidateId = e.dataTransfer.getData('candidateId');
    if (candidateId) {
      onDragEnd(candidateId);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${getColumnColor(column.color)} rounded-xl border p-4 h-full transition-colors backdrop-blur-sm`}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className={`text-md font-semibold ${getTitleColor(column.color)}`}>
          {column.title}
        </h3>
        <span
          className={`text-xs font-medium px-2 py-1 rounded-full ${getCountBadgeColor(
            column.color
          )}`}
        >
          {candidates.length}
        </span>
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {visibleCandidates.map((candidate, index) => (
          <KanbanCard key={candidate._id} candidate={candidate} index={index} />
        ))}

        {/* Empty Column */}
        {candidates.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`text-center py-6 rounded-lg border-2 border-dashed ${
              theme === 'dark'
                ? 'text-gray-400 border-gray-700/50 bg-gray-800/20'
                : 'text-gray-500 border-gray-300/50 bg-white/50'
            }`}
          >
            <p className="text-sm">Drop candidates here</p>
          </motion.div>
        )}
      </div>

      {/* Load More Button */}
      {hasMore && (
        <div className="mt-4 flex justify-center">
          <button
            onClick={handleLoadMore}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-indigo-500 text-white hover:bg-indigo-600 transition"
          >
            Load More
          </button>
        </div>
      )}
    </motion.div>
  );
};

export default KanbanColumn;
