import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from 'framer-motion';
import { UsersIcon, UserGroupIcon, CogIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { useSelector, useDispatch } from 'react-redux';
import { setTheme } from '../store/slices/uiSlice';

// ====================================================================================
// StatsCard Component (Reused from Dashboard)
// ====================================================================================
const StatsCard = ({ title, value, icon: Icon, color, isDarkMode, onClick }) => {
  const colorClasses = {
    blue: isDarkMode ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-600',
    green: isDarkMode ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-600',
    amber: isDarkMode ? 'bg-amber-900/30 text-amber-400' : 'bg-amber-100 text-amber-600',
    purple: isDarkMode ? 'bg-purple-900/30 text-purple-400' : 'bg-purple-100 text-purple-600',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.05, y: -4 }}
      transition={{ duration: 0.3 }}
      className={`p-6 rounded-xl border transition-all cursor-pointer ${
        isDarkMode
          ? 'bg-gray-800/80 border-gray-700 backdrop-blur-sm hover:border-blue-500'
          : 'bg-white/80 border-gray-200 backdrop-blur-sm hover:border-blue-400'
      } shadow-lg hover:shadow-xl`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1">
          <p className={`text-xs ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{title}</p>
          <h3 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            {value}
          </h3>
        </div>
        <motion.div
          whileHover={{ scale: 1.1, rotate: 6 }}
          className={`p-3 rounded-xl ${colorClasses[color]}`}
        >
          <Icon className="w-6 h-6" />
        </motion.div>
      </div>
    </motion.div>
  );
};

// ====================================================================================
// Main Users Component
// ====================================================================================
export default function Users() {
  const dispatch = useDispatch();
  const { theme } = useSelector((state) => state.ui);
  const isDarkMode = theme === 'dark';
  
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "recruiter",
    status: "Active",
    phone: "",
    location: "",
    department: "",
    position: "",
    employeeId: "",
  });

  const API_URL = "http://localhost:5000/api/users";

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_URL);
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("❌ Error fetching users:", err);
      setError("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: users.length,
    active: users.filter((u) => u.status === 'Active').length,
    recruiters: users.filter((u) => u.role === 'recruiter').length,
    hr: users.filter((u) => u.role === 'hr').length,
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openModal = (user = null) => {
    if (user) {
      setEditingUser(user);
      setFormData({ ...user, password: "" });
    } else {
      setEditingUser(null);
      setFormData({
        name: "",
        email: "",
        password: "",
        role: "recruiter",
        status: "Active",
        phone: "",
        location: "",
        department: "",
        position: "",
        employeeId: "",
      });
    }
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await axios.put(`${API_URL}/${editingUser._id}`, formData);
      } else {
        await axios.post(API_URL, formData);
      }
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      console.error("❌ Error saving user:", err);
      alert("Failed to save user");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        fetchUsers();
      } catch (err) {
        console.error("❌ Error deleting user:", err);
        alert("Failed to delete user");
      }
    }
  };

  if (error) return <p className="p-4 text-red-500">{error}</p>;

  return (
    <div
      className={`min-h-screen transition-colors duration-300 p-6 ${
        isDarkMode
          ? "bg-gradient-to-br from-[#0B0E11] to-[#111418] text-white"
          : "bg-gradient-to-br from-slate-50 to-blue-50 text-gray-900"
      }`}
    >
      <div
        className={`absolute inset-0 z-0 transition-opacity duration-500 ${
          isDarkMode
            ? 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/10 via-transparent to-transparent'
            : 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-200/50 via-transparent to-transparent'
        }`}
      ></div>

      <div className="space-y-6 max-w-[1500px] mx-auto relative z-10">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex justify-between items-center mb-6"
        >
          <div>
            <h1  className="font-bold text-3xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              User Management 👥
            </h1>
            <p className={`text-md ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Manage user accounts, roles, and access.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => openModal()}
              className="px-3 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition shadow-md"
            >
              + Add New User
            </button>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          <StatsCard
            title="Total Users"
            value={stats.total}
            icon={UserGroupIcon}
            color="blue"
            isDarkMode={isDarkMode}
          />
          <StatsCard
            title="Recruiters"
            value={stats.recruiters}
            icon={UsersIcon}
            color="purple"
            isDarkMode={isDarkMode}
          />
          <StatsCard
            title="HR"
            value={stats.hr}
            icon={CogIcon}
            color="amber"
            isDarkMode={isDarkMode}
          />
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className={`p-6 rounded-xl shadow-lg border ${
              isDarkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-white border-gray-200'
            }`}
          >
            {/* Search and Filter */}
            <div className="mb-4">
              <input
                type="text"
                placeholder="Search by name or email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={`w-full p-2 border rounded-lg transition-colors ${
                  isDarkMode
                    ? "bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    : "bg-gray-100 border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                }`}
              />
            </div>

            {/* Users Table */}
            <div className="overflow-x-auto rounded-lg shadow-inner">
              <table
                className={`w-full border-collapse ${
                  isDarkMode ? "bg-gray-900/60" : "bg-white"
                }`}
              >
                <thead>
                  <tr className={isDarkMode ? "bg-gray-700 text-gray-200" : "bg-gray-100 text-gray-600"}>
                    <th className="p-3 text-left font-semibold">Name</th>
                    <th className="p-3 text-left font-semibold">Email</th>
                    <th className="p-3 text-left font-semibold">Role</th>
                    <th className="p-3 text-left font-semibold">Status</th>
                    <th className="p-3 text-left font-semibold hidden md:table-cell">Department</th>
                    <th className="p-3 text-left font-semibold hidden lg:table-cell">Location</th>
                    <th className="p-3 text-left font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {loading ? (
                      <tr key="users-loading-row" className={isDarkMode ? "bg-gray-800" : "bg-white"}>
                        <td colSpan="7" className="p-6 text-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
                          <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>Loading users...</p>
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.length > 0 ? (
                        filteredUsers.map((user) => (
                          <motion.tr
                            key={user._id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                            className={`border-b ${
                              isDarkMode ? "border-gray-700 hover:bg-gray-700" : "border-gray-200 hover:bg-gray-50"
                            }`}
                          >
                            <td className="p-3">{user.name}</td>
                            <td className="p-3">{user.email}</td>
                            <td className="p-3 capitalize">{user.role}</td>
                            <td className="p-3">
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                user.status === 'Active' ? 'bg-green-500/20 text-green-500' :
                                user.status === 'Inactive' ? 'bg-red-500/20 text-red-500' :
                                'bg-gray-500/20 text-gray-500'
                              }`}>
                                {user.status}
                              </span>
                            </td>
                            <td className="p-3 hidden md:table-cell">{user.department}</td>
                            <td className="p-3 hidden lg:table-cell">{user.location}</td>
                            <td className="p-3 space-x-2">
                              <button
                                onClick={() => openModal(user)}
                                className="px-3 py-1 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-transform transform-gpu hover:scale-105"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(user._id)}
                                className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-transform transform-gpu hover:scale-105"
                              >
                                Delete
                              </button>
                            </td>
                          </motion.tr>
                        ))
                      ) : (
                        <tr key="users-empty-row" className={isDarkMode ? "bg-gray-800" : "bg-white"}>
                          <td colSpan="7" className="p-6 text-center text-gray-400">
                            No users found
                          </td>
                        </tr>
                      )
                    )}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Modal for Add/Edit */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            key="user-form-modal-container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              transition={{ duration: 0.2 }}
              className={`p-6 rounded-xl shadow-lg w-96 ${
                isDarkMode ? "bg-gray-800 text-white" : "bg-white text-gray-900"
              }`}
            >
              <h2 className="text-xl font-bold mb-4">
                {editingUser ? "Edit User" : "Add User"}
              </h2>
              <form onSubmit={handleSave} className="space-y-3">
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Name"
                  className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'}`}
                  required
                />
                <input
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email"
                  type="email"
                  className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'}`}
                  required
                />
                {!editingUser && (
                  <input
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Password"
                    type="password"
                    className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'}`}
                    required
                  />
                )}
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'}`}
                >
                  <option value="admin">Admin</option>
                  <option value="recruiter">Recruiter</option>
                  <option value="hr">HR</option>
                </select>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'}`}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Pending">Pending</option>
                  <option value="Suspended">Suspended</option>
                </select>
                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Phone"
                  className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'}`}
                />
                <input
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Location"
                  className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'}`}
                />
                <input
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="Department"
                  className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'}`}
                />
                <input
                  name="position"
                  value={formData.position}
                  onChange={handleChange}
                  placeholder="Position"
                  className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'}`}
                />
                <input
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleChange}
                  placeholder="Employee ID"
                  className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'}`}
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-3 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Save
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}