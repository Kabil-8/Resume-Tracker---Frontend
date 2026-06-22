import React from "react";
import { motion } from "framer-motion";
import {
  PlusIcon,
  EnvelopeIcon,
  CalendarDaysIcon,
  DocumentTextIcon,
  UserPlusIcon,
  ChartBarIcon,
} from "@heroicons/react/24/outline";

const QuickActions = () => {
  const actions = [
    {
      id: 1,
      title: "Add Candidate",
      icon: PlusIcon,
      color: "#6366F1", // Indigo
      description: "Manually add new candidate",
    },
    {
      id: 2,
      title: "Schedule Interview",
      icon: CalendarDaysIcon,
      color: "#10B981", // Green
      description: "Set up a new interview",
    },
    {
      id: 3,
      title: "Send Email",
      icon: EnvelopeIcon,
      color: "#F59E0B", // Amber
      description: "Send bulk emails to candidates",
    },
    {
      id: 4,
      title: "Generate Report",
      icon: ChartBarIcon,
      color: "#8B5CF6", // Purple
      description: "Create recruitment reports",
    },
    {
      id: 5,
      title: "Create Job Post",
      icon: DocumentTextIcon,
      color: "#3B82F6", // Blue
      description: "Post a new job opening",
    },
    {
      id: 6,
      title: "Add Team Member",
      icon: UserPlusIcon,
      color: "#EC4899", // Pink
      description: "Invite HR team members",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 shadow-2xl"
    >
      <h3 className="text-lg font-semibold text-white mb-6">Quick Actions</h3>
      <div className="grid grid-cols-2 gap-5">
        {actions.map((action, index) => (
          <motion.button
            key={action.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.95 }}
            className="flex flex-col items-center justify-center p-5 bg-white/5 rounded-xl border border-white/10 shadow-md hover:shadow-xl transition-all"
          >
            <div
              className="p-3 rounded-xl mb-3 shadow-lg"
              style={{ backgroundColor: action.color }}
            >
              <action.icon className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm font-medium text-white">
              {action.title}
            </span>
            <span className="text-xs text-gray-300 mt-1 text-center">
              {action.description}
            </span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};

export default QuickActions;
