import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const ActivityChart = ({ type }) => {
  const barData = [
    { name: 'Jan', applications: 45, shortlisted: 12, rejected: 20 },
    { name: 'Feb', applications: 52, shortlisted: 18, rejected: 25 },
    { name: 'Mar', applications: 38, shortlisted: 15, rejected: 18 },
    { name: 'Apr', applications: 61, shortlisted: 22, rejected: 30 },
    { name: 'May', applications: 48, shortlisted: 16, rejected: 22 },
    { name: 'Jun', applications: 55, shortlisted: 20, rejected: 28 },
  ];

  const pieData = [
    { name: 'Shortlisted', value: 103, color: '#10B981' },
    { name: 'Pending', value: 89, color: '#F59E0B' },
    { name: 'Rejected', value: 143, color: '#EF4444' },
  ];

  if (type === 'pie') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 shadow-2xl"
      >
        <h3 className="text-lg font-semibold text-white mb-6">Candidate Status Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              labelLine={false}
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="flex justify-center space-x-6 mt-4">
          {pieData.map((entry, index) => (
            <div key={index} className="flex items-center">
              <div
                className="w-3 h-3 rounded-full mr-2"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-gray-300 text-sm">{entry.name}</span>
            </div>
          ))}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 shadow-2xl"
    >
      <h3 className="text-lg font-semibold text-white mb-6">Monthly Application Trends</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={barData}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
          <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
          <YAxis stroke="rgba(255,255,255,0.5)" />
          <Bar dataKey="applications" fill="#6366F1" radius={[4, 4, 0, 0]} />
          <Bar dataKey="shortlisted" fill="#10B981" radius={[4, 4, 0, 0]} />
          <Bar dataKey="rejected" fill="#EF4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <div className="flex justify-center space-x-6 mt-4">
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-indigo-500 mr-2" />
          <span className="text-gray-300 text-sm">Applications</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-green-500 mr-2" />
          <span className="text-gray-300 text-sm">Shortlisted</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-red-500 mr-2" />
          <span className="text-gray-300 text-sm">Rejected</span>
        </div>
      </div>
    </motion.div>
  );
};

export default ActivityChart;