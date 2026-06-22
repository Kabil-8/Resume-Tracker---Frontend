import React from "react";
import { motion } from "framer-motion";

const StatsCard = ({ title, value, icon: Icon, color, change, changeType }) => {
  const getChangeColor = (type) => {
    switch (type) {
      case "positive":
        return "text-green-400";
      case "negative":
        return "text-red-400";
      default:
        return "text-gray-400";
    }
  };

  const getTrendSymbol = (type) => {
    switch (type) {
      case "positive":
        return "▲";
      case "negative":
        return "▼";
      default:
        return "•";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.05, y: -4 }}
      transition={{ duration: 0.3 }}
      className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 shadow-xl hover:shadow-2xl transition-all"
    >
      <div className="flex items-center justify-between gap-4">
        {/* Left Side - Text */}
        <div>
          <p className="text-sm text-gray-300">{title}</p>
          <h3 className="text-3xl font-bold text-white">{value}</h3>
          {change && (
            <p
              className={`text-sm flex items-center gap-1 mt-1 ${getChangeColor(
                changeType || "neutral"
              )}`}
            >
              <span>{getTrendSymbol(changeType)}</span> {change}
            </p>
          )}
        </div>

        {/* Right Side - Icon */}
        <motion.div
          whileHover={{ scale: 1.1, rotate: 6 }}
          className="p-3 rounded-xl shadow-lg"
          style={{ backgroundColor: color }}
        >
          <Icon className="w-7 h-7 text-white" />
        </motion.div>
      </div>
    </motion.div>
  );
};

export default StatsCard;
