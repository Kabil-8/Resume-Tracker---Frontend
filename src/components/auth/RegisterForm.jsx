import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  EyeIcon,
  EyeSlashIcon,
  EnvelopeIcon,
  LockClosedIcon,
  UserIcon,
  BriefcaseIcon,
  ArrowRightOnRectangleIcon,
  PhoneIcon,
  MapPinIcon,
  IdentificationIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../hooks/useAuth';
import { Toaster } from 'react-hot-toast';

// Import your background image (adjust the path as needed)
import backgroundImage from '../../assets/login-bg.jpg';

const RegisterForm = () => {
const [formData, setFormData] = useState({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: 'recruiter',
  phone: '',
  location: '',
  department: '',
  position: '',
  employeeId: ''
});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [activeField, setActiveField] = useState(null);
  const { register, isLoading } = useAuth();
  

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords don't match");
      console.log(formData);
      return;
    }
    await register(formData);
  };

  // Custom Briefcase icon component with hiring theme
  const HireflowIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 text-cyan-400">
      <path fillRule="evenodd" d="M7.5 5.25a3 3 0 013-3h3a3 3 0 013 3v.205c.933.085 1.857.197 2.774.334 1.454.218 2.476 1.483 2.476 2.917v3.033c0 1.211-.734 2.352-1.936 2.752A24.726 24.726 0 0112 15.75c-2.73 0-5.357-.442-7.814-1.259-1.202-.4-1.936-1.541-1.936-2.752V8.706c0-1.434 1.022-2.7 2.476-2.917A48.814 48.814 0 017.5 5.455V5.25zm7.5 0v.09a49.488 49.488 0 00-6 0v-.09a1.5 1.5 0 011.5-1.5h3a1.5 1.5 0 011.5 1.5zm-3 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
      <path d="M3 18.4v-2.796a4.3 4.3 0 00.713.31A26.226 26.226 0 0012 17.25c2.892 0 5.68-.468 8.287-1.335.252-.084.49-.189.713-.311V18.4c0 1.452-1.047 2.728-2.523 2.923-2.12.282-4.282.427-6.477.427a49.19 49.19 0 01-6.477-.427C4.047 21.128 3 19.852 3 18.4z" />
    </svg>
  );

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Dark overlay to ensure text readability */}
      <div className="absolute inset-0 bg-black/70"></div>

      {/* Animated gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10 animate-pulse"></div>

      {/* Floating particles */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400 rounded-full"
            initial={{
              y: Math.random() * 100,
              x: Math.random() * 100,
              opacity: Math.random() * 0.5 + 0.2
            }}
            animate={{
              y: [Math.random() * 100, Math.random() * 100 + 50, Math.random() * 100],
              x: [Math.random() * 100, Math.random() * 100 + 30, Math.random() * 100],
              opacity: [0.2, 0.8, 0.2]
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              boxShadow: '0 0 8px #06b6d4, 0 0 12px #06b6d4'
            }}
          />
        ))}
      </div>

      {/* Glowing orbs */}
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl"></div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo + Title */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col items-center justify-center mb-2"
          >
            <motion.div
              whileHover={{ rotate: 5, scale: 1.1 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="bg-cyan-500/10 p-3 rounded-2xl border border-cyan-400/30 mb-3"
            >
              <HireflowIcon />
            </motion.div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-400 bg-clip-text text-transparent font-orbitron tracking-wide drop-shadow-[0_0_15px_rgba(8,145,178,0.7)]">
              HIREFLOW
            </h1>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-cyan-300/90 text-sm font-light tracking-widest font-poppins uppercase mt-2 flex items-center justify-center"
          >
            <ArrowRightOnRectangleIcon className="w-4 h-4 mr-2" />
            Create Your Account
          </motion.p>
        </div>

        {/* Register Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="bg-gray-900/80 backdrop-blur-md rounded-2xl border border-cyan-400/30 p-8 shadow-2xl relative overflow-hidden hover:border-cyan-400/50 transition-all duration-500 group"
        >
          {/* Form header */}
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-bold text-cyan-100 flex items-center justify-center">
              <UserIcon className="w-6 h-6 mr-2" />
              Create Account
            </h2>
            <p className="text-cyan-400/80 text-sm mt-1">Join our hiring platform</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-cyan-300 mb-2 flex items-center">
                <UserIcon className="w-4 h-4 mr-2" />
                Full Name
              </label>
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserIcon className="h-5 w-5 text-cyan-400/50" />
                </div>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  onFocus={() => setActiveField('name')}
                  onBlur={() => setActiveField(null)}
                  className="w-full px-4 py-3 pl-10 bg-gray-800/70 border border-cyan-400/30 rounded-xl text-cyan-100 placeholder-cyan-400/50 focus:outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 transition-all"
                  placeholder="Enter your full name"
                  required
                />
              </motion.div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-cyan-300 mb-2 flex items-center">
                <EnvelopeIcon className="w-4 h-4 mr-2" />
                Email Address
              </label>
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <EnvelopeIcon className="h-5 w-5 text-cyan-400/50" />
                </div>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  onFocus={() => setActiveField('email')}
                  onBlur={() => setActiveField(null)}
                  className="w-full px-4 py-3 pl-10 bg-gray-800/70 border border-cyan-400/30 rounded-xl text-cyan-100 placeholder-cyan-400/50 focus:outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 transition-all"
                  placeholder="Enter your email"
                  required
                />
              </motion.div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-cyan-300 mb-2 flex items-center">
                <LockClosedIcon className="w-4 h-4 mr-2" />
                Password
              </label>
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <LockClosedIcon className="h-5 w-5 text-cyan-400/50" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => setActiveField('password')}
                  onBlur={() => setActiveField(null)}
                  className="w-full px-4 py-3 pl-10 pr-12 bg-gray-800/70 border border-cyan-400/30 rounded-xl text-cyan-100 placeholder-cyan-400/50 focus:outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 transition-all"
                  placeholder="Create a password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-cyan-400/70 hover:text-cyan-400 transition p-1 rounded-md hover:bg-cyan-400/10"
                >
                  {showPassword ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                </button>
              </motion.div>
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-cyan-300 mb-2 flex items-center">
                <LockClosedIcon className="w-4 h-4 mr-2" />
                Confirm Password
              </label>
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <LockClosedIcon className="h-5 w-5 text-cyan-400/50" />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onFocus={() => setActiveField('confirmPassword')}
                  onBlur={() => setActiveField(null)}
                  className="w-full px-4 py-3 pl-10 pr-12 bg-gray-800/70 border border-cyan-400/30 rounded-xl text-cyan-100 placeholder-cyan-400/50 focus:outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 transition-all"
                  placeholder="Confirm your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-cyan-400/70 hover:text-cyan-400 transition p-1 rounded-md hover:bg-cyan-400/10"
                >
                  {showConfirmPassword ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                </button>
              </motion.div>
            </div>

            {/* Role */}
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-cyan-300 mb-2 flex items-center">
                <BriefcaseIcon className="w-4 h-4 mr-2" />
                Role
              </label>
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <BriefcaseIcon className="h-5 w-5 text-cyan-400/50" />
                </div>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  onFocus={() => setActiveField('role')}
                  onBlur={() => setActiveField(null)}
                  className="w-full px-4 py-3 pl-10 bg-gray-800/70 border border-cyan-400/30 rounded-xl text-cyan-100 focus:outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 transition-all appearance-none"
                  required
                >
                  <option value="recruiter">Recruiter</option>
                  <option value="hr">HR</option>
                  <option value="admin">Admin</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-cyan-400/50" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
              </motion.div>
            </div>

            {/* Department */}
            <div>
              <label htmlFor="department" className="block text-sm font-medium text-cyan-300 mb-2 flex items-center">
                <BriefcaseIcon className="w-4 h-4 mr-2" />
                Department
              </label>
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <BriefcaseIcon className="h-5 w-5 text-cyan-400/50" />
                </div>
                <select
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  onFocus={() => setActiveField('department')}
                  onBlur={() => setActiveField(null)}
                  className="w-full px-4 py-3 pl-10 bg-gray-800/70 border border-cyan-400/30 rounded-xl text-cyan-100 focus:outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 transition-all appearance-none"
                >
                  <option value="">Select Department</option>
                  <option value="HR">HR</option>
                  <option value="Recruitment">Recruitment</option>
                  <option value="Management">Management</option>
                  <option value="IT">IT</option>
                  <option value="Finance">Finance</option>
                  <option value="Operations">Operations</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-cyan-400/50" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
              </motion.div>
            </div>

            {/* Position */}
            <div>
              <label htmlFor="position" className="block text-sm font-medium text-cyan-300 mb-2 flex items-center">
                <IdentificationIcon className="w-4 h-4 mr-2" />
                Position
              </label>
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <IdentificationIcon className="h-5 w-5 text-cyan-400/50" />
                </div>
                <input
                  type="text"
                  id="position"
                  name="position"
                  value={formData.position}
                  onChange={handleChange}
                  onFocus={() => setActiveField('position')}
                  onBlur={() => setActiveField(null)}
                  className="w-full px-4 py-3 pl-10 bg-gray-800/70 border border-cyan-400/30 rounded-xl text-cyan-100 placeholder-cyan-400/50 focus:outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 transition-all"
                  placeholder="Your job position"
                />
              </motion.div>
            </div>

            {/* Employee ID */}
            <div>
              <label htmlFor="employeeId" className="block text-sm font-medium text-cyan-300 mb-2 flex items-center">
                <IdentificationIcon className="w-4 h-4 mr-2" />
                Employee ID
              </label>
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <IdentificationIcon className="h-5 w-5 text-cyan-400/50" />
                </div>
                <input
                  type="text"
                  id="employeeId"
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleChange}
                  onFocus={() => setActiveField('employeeId')}
                  onBlur={() => setActiveField(null)}
                  className="w-full px-4 py-3 pl-10 bg-gray-800/70 border border-cyan-400/30 rounded-xl text-cyan-100 placeholder-cyan-400/50 focus:outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 transition-all"
                  placeholder="Your employee ID"
                />
              </motion.div>
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-cyan-300 mb-2 flex items-center">
                <PhoneIcon className="w-4 h-4 mr-2" />
                Phone
              </label>
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <PhoneIcon className="h-5 w-5 text-cyan-400/50" />
                </div>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  onFocus={() => setActiveField('phone')}
                  onBlur={() => setActiveField(null)}
                  className="w-full px-4 py-3 pl-10 bg-gray-800/70 border border-cyan-400/30 rounded-xl text-cyan-100 placeholder-cyan-400/50 focus:outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 transition-all"
                  placeholder="Your phone number"
                />
              </motion.div>
            </div>

            {/* Location */}
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-cyan-300 mb-2 flex items-center">
                <MapPinIcon className="w-4 h-4 mr-2" />
                Location
              </label>
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPinIcon className="h-5 w-5 text-cyan-400/50" />
                </div>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  onFocus={() => setActiveField('location')}
                  onBlur={() => setActiveField(null)}
                  className="w-full px-4 py-3 pl-10 bg-gray-800/70 border border-cyan-400/30 rounded-xl text-cyan-100 placeholder-cyan-400/50 focus:outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 transition-all"
                  placeholder="Your location"
                />
              </motion.div>
            </div>

            {/* Register button */}
            <motion.button
              whileHover={{
                scale: 1.03,
                boxShadow: "0 0 20px rgba(6, 182, 212, 0.5)"
              }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-medium text-sm tracking-wide hover:from-cyan-600 hover:to-blue-700 focus:outline-none focus:ring-4 focus:ring-cyan-500/30 transition-all duration-300 disabled:opacity-50 relative overflow-hidden group flex items-center justify-center mt-4"
            >
              <UserIcon className="w-5 h-5 mr-2" />
              <span className="relative z-10">{isLoading ? "Creating Account..." : "Create Account"}</span>
              <motion.span
                className="absolute inset-0 bg-gradient-to-r from-cyan-600 to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                initial={false}
                animate={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
              />
            </motion.button>
          </form>
        </motion.div>
        {/* ADD THE BACK TO LOGIN LINK HERE */}
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ delay: 1 }}
  className="text-center mt-4"
>
  <p className="text-cyan-300/80 text-sm">
    Already have an account?{' '}
    <Link
      to="/login"
      className="text-cyan-400 font-medium hover:text-cyan-300 underline transition-colors"
    >
      Back to Login
    </Link>
  </p>
</motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="text-center mt-6 text-cyan-500/60 text-xs flex items-center justify-center"
        >
          <LockClosedIcon className="w-3 h-3 mr-1" />
          © {new Date().getFullYear()} HireFlow. All rights reserved.
        </motion.div>
      </motion.div>

      {/* Toast container */}
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#0c4a6e',
            color: '#e0f2fe',
            border: '1px solid #06b6d4',
            boxShadow: '0 0 15px rgba(8, 145, 178, 0.7)',
            borderRadius: '12px',
            fontWeight: '500',
            fontSize: '16px',
          },
        }}
      />
    </div>
  );
};

export default RegisterForm;