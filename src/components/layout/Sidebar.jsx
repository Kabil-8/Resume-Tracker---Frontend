import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../../store/slices/authSlice';
import {
  HomeIcon,
  UsersIcon,
  ClipboardDocumentListIcon,
  ChartBarIcon,
  CogIcon,
  BellIcon,
  UserGroupIcon,
  XMarkIcon,
  Bars3Icon,
  ChevronRightIcon,
  ExclamationTriangleIcon,
  ArrowRightOnRectangleIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';

const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { theme } = useSelector((state) => state.ui);
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('sidebarCollapsed') === 'true';
  });
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [hoverTimeout, setHoverTimeout] = useState(null);
  const [isHovering, setIsHovering] = useState(false);
  const [activeHover, setActiveHover] = useState(null);

  const getNavItems = () => {
    const baseItems = [];

    if (user?.role === 'admin') {
      baseItems.push(
        { icon: HomeIcon, label: 'Dashboard', path: '/dashboard', id: 'dashboard' },
        { icon: UsersIcon, label: 'Candidates', path: '/candidates', id: 'candidates' },
        { icon: ClipboardDocumentListIcon, label: 'Shortlisted', path: '/shortlist', id: 'shortlist' },
         { icon: DocumentTextIcon, label: 'Interviews', path: '/interviews', id: 'interviews' },
        { icon: UserGroupIcon, label: 'Users', path: '/users', id: 'users' },
        { icon: ChartBarIcon, label: 'Analytics', path: '/analytics', id: 'analytics' },
        { icon: BellIcon, label: 'Notifications', path: '/notifications', id: 'notifications' },
        { icon: CogIcon, label: 'Settings', path: '/settings', id: 'settings' }
      );
    } else if (user?.role === 'hr') {
      baseItems.push(
        { icon: HomeIcon, label: 'Dashboard', path: '/hrdashboard', id: 'hrdashboard' },
        { icon: UsersIcon, label: 'Candidates', path: '/candidates', id: 'candidates' },
        { icon: ClipboardDocumentListIcon, label: 'Shortlisted', path: '/shortlist', id: 'shortlist' },
        { icon: DocumentTextIcon, label: 'Interviews', path: '/interviews', id: 'interviews' },
        { icon: ChartBarIcon, label: 'Analytics', path: '/hranalytics', id: 'hranalytics' },
        { icon: BellIcon, label: 'Notifications', path: '/notifications', id: 'notifications' },
        { icon: CogIcon, label: 'Settings', path: '/settings', id: 'settings' }
      );
    } else if (user?.role === 'recruiter') {
      baseItems.push(
        { icon: HomeIcon, label: 'Dashboard', path: '/recruiterdashboard', id: 'recruiterdashboard' },
        { icon: UsersIcon, label: 'Candidates', path: '/candidates', id: 'candidates' },
        { icon: ClipboardDocumentListIcon, label: 'Shortlisted', path: '/shortlist', id: 'shortlist' },
         { icon: DocumentTextIcon, label: 'Interviews', path: '/interviews', id: 'interviews' },
        { icon: ChartBarIcon, label: 'Reports', path: '/reports', id: 'reports' },
        { icon: BellIcon, label: 'Notifications', path: '/notifications', id: 'notifications' },
        { icon: CogIcon, label: 'Settings', path: '/settings', id: 'settings' }
      );
    }

    return baseItems;
  };

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    navigate('/');
    setShowLogoutModal(false);
  };

  const toggleSidebar = useCallback(() => {
    setCollapsed(prev => {
      const newState = !prev;
      localStorage.setItem('sidebarCollapsed', newState.toString());
      return newState;
    });
    setIsHovering(false);
  }, []);

  const handleMouseEnter = useCallback(() => {
    if (collapsed) {
      clearTimeout(hoverTimeout);
      setIsHovering(true);
    }
  }, [collapsed, hoverTimeout]);

  const handleMouseLeave = useCallback(() => {
    if (collapsed) {
      const timeout = setTimeout(() => {
        setIsHovering(false);
      }, 200);
      setHoverTimeout(timeout);
    }
  }, [collapsed]);

  useEffect(() => {
    return () => {
      clearTimeout(hoverTimeout);
    };
  }, [hoverTimeout]);

  const isLightTheme = theme === 'light';
  const sidebarWidth = collapsed ? (isHovering ? 240 : 80) : 240;

  return (
    <>
      {/* Logout Modal */}
      <AnimatePresence>
        {showLogoutModal && (
          <motion.div
            key="logout-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-[60] p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 20, stiffness: 50 }}
              className={`rounded-xl shadow-xl max-w-md w-full border overflow-hidden ${
                isLightTheme
                  ? 'bg-white border-gray-200'
                  : 'bg-[#111418] border-gray-800'
              }`}
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center">
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 0.6 }}
                    >
                      <ExclamationTriangleIcon className={`mr-3 w-6 h-6 ${
                        isLightTheme ? 'text-cyan-600' : 'text-cyan-500'
                      }`} />
                    </motion.div>
                    <h3 className={`text-xl font-semibold ${
                      isLightTheme ? 'text-gray-900' : 'text-white'
                    }`}>
                      Confirm Logout
                    </h3>
                  </div>
                  <button
                    onClick={() => setShowLogoutModal(false)}
                    className={`transition-colors ${
                      isLightTheme
                        ? 'text-gray-500 hover:text-cyan-600'
                        : 'text-gray-400 hover:text-cyan-400'
                    }`}
                  >
                    <XMarkIcon className="w-6 h-6" />
                  </button>
                </div>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className={`mb-6 ${
                    isLightTheme ? 'text-gray-600' : 'text-gray-300'
                  }`}
                >
                  Are you sure you want to logout from your account?
                </motion.p>
                <div className="flex justify-end gap-4">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setShowLogoutModal(false)}
                    className={`px-5 py-2.5 rounded-lg transition-colors ${
                      isLightTheme
                        ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                        : 'bg-gray-800 text-white hover:bg-gray-700'
                    }`}
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleLogout}
                    className={`px-5 py-2.5 rounded-lg text-white hover:shadow-cyan-500/20 flex items-center shadow-md transition-all ${
                      isLightTheme
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-500'
                        : 'bg-gradient-to-r from-cyan-600 to-purple-600'
                    }`}
                  >
                    <ArrowRightOnRectangleIcon className="w-5 h-5 mr-2" />
                    Logout
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar Trigger Zone */}
      {collapsed && (
        <div
          className="fixed top-0 left-0 h-full w-12 z-30 transition-opacity duration-200"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={{ width: collapsed ? 80 : 240 }}
        animate={{ width: sidebarWidth }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
        className={`fixed top-0 left-0 h-full z-40 p-4 flex flex-col justify-between overflow-hidden ${
          isLightTheme
            ? 'border-r border-gray-200 bg-gradient-to-b from-white to-[#F1F5F9] text-gray-800 shadow-sm'
            : 'border-r border-gray-800 bg-[#0C0F13] text-white'
        }`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div>
          {/* Header with Toggle */}
          <motion.div layout className="flex justify-end mb-6">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleSidebar}
              className={`p-1.5 rounded-lg transition-colors ${
                isLightTheme
                  ? 'text-gray-500 hover:bg-gray-100'
                  : 'text-gray-400 hover:bg-cyan-900/30 hover:text-cyan-400'
              }`}
              title={collapsed ? 'Expand' : 'Collapse'}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <AnimatePresence mode="wait">
                {collapsed ? (
                  <motion.div
                    key="bars"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Bars3Icon className="w-5 h-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="xmark"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <XMarkIcon className="w-5 h-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </motion.div>

          {/* Logo */}
          <motion.div
            layout
            className={`flex items-center justify-center mb-6 p-2 rounded-lg transition-colors duration-300 ${
              (!collapsed || isHovering) 
                ? isLightTheme ? 'bg-cyan-100' : 'bg-cyan-900/20' 
                : ''
            }`}
          >
            <motion.div
              className="flex flex-col items-center"
              animate={{ scale: collapsed && !isHovering ? 0.9 : 1 }}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shadow-sm mb-2 ${
                isLightTheme
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-500'
                  : 'bg-gradient-to-r from-cyan-500 to-purple-600 shadow'
              }`}>
                <UsersIcon className="w-6 h-6 text-white" />
              </div>
              <motion.span
                animate={{
                  opacity: !collapsed || isHovering ? 1 : 0,
                  height: !collapsed || isHovering ? 'auto' : 0
                }}
                transition={{ duration: 0.15 }}
                className={`font-bold text-lg bg-clip-text text-transparent whitespace-nowrap ${
                  isLightTheme
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600'
                    : 'bg-gradient-to-r from-cyan-300 to-purple-300'
                }`}
              >
                HireFlow
              </motion.span>
            </motion.div>
          </motion.div>

          {/* Navigation */}
          <nav className="space-y-1">
            {getNavItems().map(({ path, label, icon: Icon, id }) => (
              <motion.div
                key={id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                layout
                onHoverStart={() => setActiveHover(id)}
                onHoverEnd={() => setActiveHover(null)}
                transition={{ duration: 0.15 }}
              >
                <NavLink
                  to={path}
                  className={({ isActive }) =>
                    `flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 relative
                    ${collapsed && !isHovering ? 'justify-center px-0' : 'justify-between'}
                    ${
                      isActive
                        ? isLightTheme
                          ? 'bg-[#00CFFF] text-white shadow-sm'
                          : 'bg-[#00CFFF] text-[#0C0F13] shadow-lg shadow-cyan-500/30'
                        : isLightTheme
                          ? 'text-gray-600 hover:bg-gray-100'
                          : 'text-gray-300 hover:bg-cyan-900/20 hover:text-cyan-300 hover:shadow-cyan-500/10'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center">
                        <motion.span
                          animate={{
                            color: isActive 
                              ? isLightTheme ? '#ffffff' : '#0C0F13'
                              : activeHover === id 
                                ? '#00CFFF' 
                                : isLightTheme ? '#374151' : '#d1d5db',
                            scale: activeHover === id ? 1.1 : 1
                          }}
                          transition={{ duration: 0.15 }}
                          className={`flex ${collapsed && !isHovering ? 'justify-center w-full' : ''}`}
                        >
                          <Icon className="w-5 h-5" />
                        </motion.span>
                        <motion.span
                          animate={{
                            opacity: !collapsed || isHovering ? 1 : 0,
                            x: !collapsed || isHovering ? 0 : -10
                          }}
                          transition={{ duration: 0.15 }}
                          className={`ml-2 whitespace-nowrap overflow-hidden ${collapsed && !isHovering ? 'hidden' : 'block'}`}
                        >
                          {label}
                        </motion.span>
                      </div>
                      {(!collapsed || isHovering) && isActive && (
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.15 }}
                          className={collapsed && !isHovering ? 'hidden' : 'block'}
                        >
                          <ChevronRightIcon className={`w-4 h-4 ${isLightTheme ? 'text-white' : 'text-[#0C0F13]'}`} />
                        </motion.span>
                      )}
                    </>
                  )}
                </NavLink>
              </motion.div>
            ))}
          </nav>
        </div>

        {/* User Profile & Logout */}
        <div className={`p-3 space-y-2 ${isLightTheme ? 'border-t border-gray-200' : 'border-t border-gray-800'}`}>
          {/* User Profile */}
          <motion.div
            layout
            className={`flex items-center px-3 py-2.5 rounded-lg ${
              collapsed && !isHovering ? 'justify-center' : 'justify-start'
            } ${isLightTheme ? 'bg-gray-100' : 'bg-cyan-900/10'}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              isLightTheme
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500'
                : 'bg-gradient-to-r from-cyan-500 to-purple-600'
            }`}>
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
              ) : (
                <span className="text-white text-xs font-medium">
                  {user?.name?.charAt(0) || 'U'}
                </span>
              )}
            </div>
            <motion.div
              animate={{
                opacity: !collapsed || isHovering ? 1 : 0,
                x: !collapsed || isHovering ? 0 : -10
              }}
              transition={{ duration: 0.15 }}
              className={`ml-2 whitespace-nowrap overflow-hidden ${collapsed && !isHovering ? 'hidden' : 'block'}`}
            >
              <p className={`text-sm font-medium ${isLightTheme ? 'text-gray-900' : 'text-white'}`}>
                {user?.name}
              </p>
              <p className={`text-xs capitalize ${isLightTheme ? 'text-cyan-600' : 'text-cyan-300'}`}>
                {user?.role}
              </p>
            </motion.div>
          </motion.div>

          {/* Logout Button */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowLogoutModal(true)}
            className={`flex items-center w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer
            ${collapsed && !isHovering ? 'justify-center px-0' : 'justify-start'}
            ${
              isLightTheme
                ? 'bg-cyan-100 text-cyan-700 hover:bg-cyan-200'
                : 'bg-gradient-to-r from-cyan-900/20 to-purple-900/20 text-cyan-300 hover:from-cyan-900/30 hover:to-purple-900/30 hover:text-cyan-200 hover:shadow-cyan-500/10'
            } relative overflow-hidden`}
            title={collapsed && !isHovering ? "Logout" : ""}
            transition={{ duration: 0.15 }}
          >
            {!isLightTheme && (
              <motion.div
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 0.1 }}
                className="absolute inset-0 bg-cyan-700"
              />
            )}
            
            <motion.div
              animate={{
                scale: [1, 1.05, 1],
                transition: { repeat: Infinity, duration: 2 }
              }}
              className={`relative ${collapsed && !isHovering ? 'mx-auto' : 'mr-1.5'}`}
            >
              <ArrowRightOnRectangleIcon className="w-5 h-5" />
            </motion.div>
            
            <motion.span
              animate={{
                opacity: !collapsed || isHovering ? 1 : 0,
                x: !collapsed || isHovering ? 0 : -10
              }}
              transition={{ duration: 0.15 }}
              className={`whitespace-nowrap overflow-hidden ${collapsed && !isHovering ? 'hidden' : 'block'}`}
            >
              Logout
            </motion.span>
          </motion.div>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;