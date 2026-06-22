import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  EyeIcon,
  EyeSlashIcon,
  EnvelopeIcon,
  LockClosedIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../hooks/useAuth';
import { Toaster } from 'react-hot-toast';

// Import your background image (adjust the path as needed)
import backgroundImage from '../../assets/login-bg.jpg';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [activeField, setActiveField] = useState(null);
  const { login, isLoading } = useAuth();

const handleSubmit = async (e) => {
  e.preventDefault();
  await login({ email, password });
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
        <div className="text-center mb-10">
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
            Streamline Your Hiring Process
          </motion.p>
        </div>

        {/* Login Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="bg-gray-900/80 backdrop-blur-md rounded-2xl border border-cyan-400/30 p-8 shadow-2xl relative overflow-hidden hover:border-cyan-400/50 transition-all duration-500 group"
        >
          {/* Form header */}
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-cyan-100 flex items-center justify-center">
              <ArrowRightOnRectangleIcon className="w-6 h-6 mr-2" />
              Welcome Back
            </h2>
            <p className="text-cyan-400/80 text-sm mt-1">Sign in to access your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setActiveField('password')}
                  onBlur={() => setActiveField(null)}
                  className="w-full px-4 py-3 pl-10 pr-12 bg-gray-800/70 border border-cyan-400/30 rounded-xl text-cyan-100 placeholder-cyan-400/50 focus:outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 transition-all"
                  placeholder="Enter your password"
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

            {/* Sign In button */}
            <motion.button
              whileHover={{
                scale: 1.03,
                boxShadow: "0 0 20px rgba(6, 182, 212, 0.5)"
              }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-medium text-sm tracking-wide hover:from-cyan-600 hover:to-blue-700 focus:outline-none focus:ring-4 focus:ring-cyan-500/30 transition-all duration-300 disabled:opacity-50 relative overflow-hidden group flex items-center justify-center"
            >
              <ArrowRightOnRectangleIcon className="w-5 h-5 mr-2" />
              <span className="relative z-10">{isLoading ? "Signing in..." : "Sign In"}</span>
              <motion.span
                className="absolute inset-0 bg-gradient-to-r from-cyan-600 to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                initial={false}
                animate={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
              />
            </motion.button>
          </form>
        </motion.div>
         {/* Add this registration link section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center mt-6"
        >
          <p className="text-cyan-300/80 text-sm">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="text-cyan-400 font-medium hover:text-cyan-300 underline transition-colors"
            >
              Register here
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

export default LoginForm;