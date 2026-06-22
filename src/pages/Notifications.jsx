import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import {
  BellIcon,
  CheckIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
  EyeIcon,
  EyeSlashIcon,
  FunnelIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  TrashIcon,
  CheckBadgeIcon,
} from '@heroicons/react/24/outline';
// import { markNotificationAsRead, markAllNotificationAsRead, clearNotifications } from '../store/slices/notificationSlice';
import { 
  markNotificationAsRead, 
  markAllNotificationsAsRead, 
  clearNotifications 
} from '../store/slices/notificationSlice';



const Notifications = () => {
  const dispatch = useDispatch();
  const { notifications, unreadCount } = useSelector((state) => state.notifications);
  const { theme } = useSelector((state) => state.ui);
  const [filter, setFilter] = useState('all'); // 'all', 'unread', 'read'
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'oldest'
  const [expandedNotification, setExpandedNotification] = useState(null);
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  const getIconByType = (type) => {
    switch (type) {
      case 'success':
        return CheckIcon;
      case 'warning':
        return ExclamationTriangleIcon;
      case 'error':
        return XCircleIcon;
      default:
        return InformationCircleIcon;
    }
  };

  const getColorByType = (type) => {
    if (theme === 'dark') {
      switch (type) {
        case 'success':
          return {
            bg: 'from-green-500/20 to-emerald-500/20',
            border: 'border-green-500/30',
            text: 'text-green-300',
            iconBg: 'from-green-500 to-emerald-600',
            badge: 'bg-green-500/20 text-green-300'
          };
        case 'warning':
          return {
            bg: 'from-yellow-500/20 to-amber-500/20',
            border: 'border-yellow-500/30',
            text: 'text-yellow-300',
            iconBg: 'from-yellow-500 to-amber-600',
            badge: 'bg-yellow-500/20 text-yellow-300'
          };
        case 'error':
          return {
            bg: 'from-red-500/20 to-rose-500/20',
            border: 'border-red-500/30',
            text: 'text-red-300',
            iconBg: 'from-red-500 to-rose-600',
            badge: 'bg-red-500/20 text-red-300'
          };
        default:
          return {
            bg: 'from-blue-500/20 to-indigo-500/20',
            border: 'border-blue-500/30',
            text: 'text-blue-300',
            iconBg: 'from-blue-500 to-indigo-600',
            badge: 'bg-blue-500/20 text-blue-300'
          };
      }
    } else {
      switch (type) {
        case 'success':
          return {
            bg: 'from-green-100 to-emerald-100',
            border: 'border-green-200',
            text: 'text-green-700',
            iconBg: 'from-green-500 to-emerald-600',
            badge: 'bg-green-100 text-green-700 border border-green-200'
          };
        case 'warning':
          return {
            bg: 'from-yellow-100 to-amber-100',
            border: 'border-yellow-200',
            text: 'text-yellow-700',
            iconBg: 'from-yellow-500 to-amber-600',
            badge: 'bg-yellow-100 text-yellow-700 border border-yellow-200'
          };
        case 'error':
          return {
            bg: 'from-red-100 to-rose-100',
            border: 'border-red-200',
            text: 'text-red-700',
            iconBg: 'from-red-500 to-rose-600',
            badge: 'bg-red-100 text-red-700 border border-red-200'
          };
        default:
          return {
            bg: 'from-blue-100 to-indigo-100',
            border: 'border-blue-200',
            text: 'text-blue-700',
            iconBg: 'from-blue-500 to-indigo-600',
            badge: 'bg-blue-100 text-blue-700 border border-blue-200'
          };
      }
    }
  };

  const handleMarkAsRead = (id) => {
    dispatch(markNotificationAsRead(id));
  };

  const toggleExpand = (id) => {
    setExpandedNotification(expandedNotification === id ? null : id);
  };

  // Filter notifications based on current filter
  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'unread') return !notification.read;
    if (filter === 'read') return notification.read;
    return true;
  });

  // Sort notifications based on current sort
  const sortedNotifications = [...filteredNotifications].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.timestamp) - new Date(a.timestamp);
    } else {
      return new Date(a.timestamp) - new Date(b.timestamp);
    }
  });

  const notificationCounts = {
    all: notifications.length,
    unread: unreadCount,
    read: notifications.length - unreadCount
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div>
          <h1 className={`text-3xl font-bold bg-gradient-to-r ${
            theme === 'dark' 
              ? 'from-blue-600 to-purple-600' 
              : 'from-blue-600 to-purple-600'
          } bg-clip-text text-transparent flex items-center`}>
            <div className={`p-2 rounded-lg mr-3 ${
              theme === 'dark' ? 'bg-indigo-900/40' : 'bg-indigo-100'
            }`}>
              <BellIcon className={`w-8 h-8 ${
                theme === 'dark' ? 'text-indigo-300' : 'text-indigo-600'
              }`} />
            </div>
            Notifications
          </h1>
          <p className={`mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''} • {notifications.length} total
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {/* Filter Dropdown */}
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowFilterMenu(!showFilterMenu)}
              className={`px-4 py-2 rounded-lg text-sm transition-colors border flex items-center ${
                theme === 'dark'
                  ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/30'
                  : 'bg-indigo-100 text-indigo-700 border-indigo-200 hover:bg-indigo-200'
              }`}
            >
              <FunnelIcon className="w-4 h-4 mr-2" />
              {filter === 'all' ? 'All' : filter === 'unread' ? 'Unread' : 'Read'}
              {showFilterMenu ? (
                <ChevronUpIcon className="w-4 h-4 ml-2" />
              ) : (
                <ChevronDownIcon className="w-4 h-4 ml-2" />
              )}
            </motion.button>

            <AnimatePresence>
              {showFilterMenu && (
                <motion.div
                  key="filter-menu-dropdown"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`absolute right-0 mt-2 w-48 rounded-lg shadow-lg z-10 overflow-hidden ${
                    theme === 'dark' 
                      ? 'bg-gray-800 border border-gray-700' 
                      : 'bg-white border border-gray-200'
                  }`}
                >
                  {['all', 'unread', 'read'].map((filterType) => (
                    <button
                      key={filterType}
                      onClick={() => {
                        setFilter(filterType);
                        setShowFilterMenu(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm flex justify-between items-center ${
                        filter === filterType 
                          ? theme === 'dark'
                            ? 'bg-indigo-500/20 text-indigo-300' 
                            : 'bg-indigo-100 text-indigo-700'
                          : theme === 'dark'
                            ? 'text-gray-300 hover:bg-gray-700'
                            : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <span>
                        {filterType === 'all' ? 'All' : filterType === 'unread' ? 'Unread' : 'Read'}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        theme === 'dark' 
                          ? 'bg-gray-700 text-gray-300' 
                          : 'bg-gray-200 text-gray-700'
                      }`}>
                        {notificationCounts[filterType]}
                      </span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {unreadCount > 0 && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => dispatch(markAllNotificationsAsRead())}
              className={`px-4 py-2 rounded-lg text-sm transition-colors border flex items-center ${
                theme === 'dark'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/30'
                  : 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200'
              }`}
            >
              <CheckBadgeIcon className="w-4 h-4 mr-2" />
              Mark All Read
            </motion.button>
          )}
          {notifications.length > 0 && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => dispatch(clearNotifications())}
              className={`px-4 py-2 rounded-lg text-sm transition-colors border flex items-center ${
                theme === 'dark'
                  ? 'bg-red-500/20 text-red-300 border-red-500/30 hover:bg-red-500/30'
                  : 'bg-red-100 text-red-700 border-red-200 hover:bg-red-200'
              }`}
            >
              <TrashIcon className="w-4 h-4 mr-2" />
              Clear All
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Sort Options */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex items-center justify-end"
      >
        <span className={`text-sm mr-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
          Sort by:
        </span>
        <div className={`flex rounded-lg p-1 ${
          theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'
        }`}>
          {['newest', 'oldest'].map((sortOption) => (
            <button
              key={sortOption}
              onClick={() => setSortBy(sortOption)}
              className={`px-3 py-1 text-sm rounded-md ${
                sortBy === sortOption
                  ? theme === 'dark'
                    ? 'bg-indigo-500 text-white'
                    : 'bg-indigo-600 text-white'
                  : theme === 'dark'
                    ? 'text-gray-400 hover:text-gray-300'
                    : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {sortOption === 'newest' ? 'Newest First' : 'Oldest First'}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Notifications List */}
      <AnimatePresence mode="wait">
        {sortedNotifications.length > 0 ? (
          <motion.div
            key="notifications-list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {sortedNotifications.map((notification, index) => {
              const Icon = getIconByType(notification.type);
              const colors = getColorByType(notification.type);
              
              return (
                <motion.div
                  key={`${notification._id || notification.id}-${index}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -2 }}
                  className={`bg-gradient-to-r ${colors.bg} ${colors.border} backdrop-blur-xl rounded-2xl border p-5 shadow-lg hover:shadow-xl transition-all duration-300 ${
                    !notification.read ? (theme === 'dark' ? 'ring-2 ring-indigo-500/30' : 'ring-2 ring-indigo-300') : ''
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      <motion.div
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className={`w-10 h-10 rounded-xl bg-gradient-to-r ${colors.iconBg} flex items-center justify-center shadow-lg flex-shrink-0`}
                      >
                        <Icon className="w-5 h-5 text-white" />
                      </motion.div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center mb-2 flex-wrap gap-2">
                          <h3 className={`text-lg font-semibold ${
                            theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}>
                            {notification.title}
                          </h3>
                          {!notification.read && (
                            <span className={`px-2 py-0.5 text-xs rounded-full ${
                              theme === 'dark' 
                                ? 'bg-indigo-500/20 text-indigo-300' 
                                : 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                            }`}>
                              New
                            </span>
                          )}
                          <span className={`px-2 py-0.5 text-xs rounded-full ${colors.badge}`}>
                            {notification.type.charAt(0).toUpperCase() + notification.type.slice(1)}
                          </span>
                        </div>
                        
                        <p className={`mb-3 whitespace-pre-wrap break-words ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          {expandedNotification === (notification._id || notification.id) 
                            ? notification.message 
                            : notification.message.length > 150
                            ? `${notification.message.substring(0, 150)}...`
                            : notification.message
                          }
                        </p>
                        
                        {notification.message.length > 150 && (
                          <button
                            onClick={() => toggleExpand(notification._id || notification.id)}
                            className={`text-sm mb-3 ${
                              theme === 'dark' 
                                ? 'text-indigo-400 hover:text-indigo-300' 
                                : 'text-indigo-600 hover:text-indigo-700'
                            }`}
                          >
                            {expandedNotification === (notification._id || notification.id) ? 'Show less' : 'Read more'}
                          </button>
                        )}
                        
                        <p className={`text-sm ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          {new Date(notification.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end space-y-2 ml-4">
                      {!notification.read && (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleMarkAsRead(notification._id)}
                          className={`p-2 rounded-lg transition-colors border flex items-center ${
                            theme === 'dark'
                              ? 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                              : 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200'
                          }`}
                          title="Mark as read"
                        >
                          <EyeIcon className="w-4 h-4" />
                        </motion.button>
                      )}
                      {notification.read && (
                        <div className={`p-2 ${
                          theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                        }`} title="Read">
                          <EyeSlashIcon className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        ) : (
          <motion.div
            key="empty-state"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`rounded-2xl border p-12 text-center shadow-2xl ${
              theme === 'dark'
                ? 'bg-white/5 border-white/20'
                : 'bg-gray-50 border-gray-200'
            }`}
          >
            <div className={`w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center ${
              theme === 'dark' ? 'bg-indigo-900/30' : 'bg-indigo-100'
            }`}>
              <BellIcon className={`w-10 h-10 ${
                theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'
              }`} />
            </div>
            <h3 className={`text-xl font-semibold mb-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-900'
            }`}>
              No Notifications
            </h3>
            <p className={`max-w-md mx-auto ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>
              {filter === 'all' 
                ? "You're all caught up! New notifications will appear here when they arrive."
                : filter === 'unread'
                ? "You don't have any unread notifications right now."
                : "You don't have any read notifications."
              }
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Notifications;