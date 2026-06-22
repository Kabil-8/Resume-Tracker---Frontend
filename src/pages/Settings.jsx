import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import {
  CogIcon,
  BellIcon,
  UserIcon,
  ShieldCheckIcon,
  PaintBrushIcon,
  GlobeAltIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  EyeIcon,
  EyeSlashIcon,
} from '@heroicons/react/24/outline';
import ThemeToggle from '../components/ui/ThemeToggle';
import { toggle3DAnimations } from '../store/slices/uiSlice';
// Update your import statement in Settings.jsx
import { 
  updateUser, 
  updatePassword // Add this import
} from '../store/slices/userSlice';

const Settings = () => {
  const dispatch = useDispatch();
  const { theme, animations3D } = useSelector((state) => state.ui);
const { user } = useSelector((state) => state.auth);
  const [activeSection, setActiveSection] = useState(null);
  const [saveStatus, setSaveStatus] = useState('idle'); // 'idle', 'saving', 'saved'
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: false,
    weeklyReports: true,
    candidateUpdates: true,
    systemAlerts: true,
    autoBackup: true,
    twoFactorAuth: false,
    sessionTimeout: '30',
    language: 'en',
    timezone: 'UTC-5',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleSettingChange = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const toggleSection = (index) => {
    setActiveSection(activeSection === index ? null : index);
  };

  const validatePasswordChange = () => {
    const errors = {};
    
    if (!settings.currentPassword) {
      errors.currentPassword = 'Current password is required';
    }
    
    if (!settings.newPassword) {
      errors.newPassword = 'New password is required';
    } else if (settings.newPassword.length < 6) {
      errors.newPassword = 'Password must be at least 6 characters';
    }
    
    if (settings.newPassword !== settings.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    
    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

const handlePasswordChange = async () => {
  if (!validatePasswordChange()) return;

  if (!user?.id) {
    setPasswordErrors({ general: 'User not authenticated' });
    return;
  }

  setSaveStatus('saving');

  try {
    console.log("Sending password change:", {
  userId: user.id,
  currentPassword: settings.currentPassword,
  newPassword: settings.newPassword
});

    await dispatch(updatePassword({
  id: user.id,
  currentPassword: settings.currentPassword,
  newPassword: settings.newPassword
})).unwrap();

console.log("Changing password for user:", user?.id);
console.log("Payload:", {
  currentPassword: settings.currentPassword,
  newPassword: settings.newPassword
});
    setSaveStatus('saved');
    setPasswordSuccess(true);
    setTimeout(() => {
      setSaveStatus('idle');
      setPasswordSuccess(false);
      setSettings(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));
    }, 2000);

  } catch (error) {
    setSaveStatus('idle');

    const errorMessage = error?.message ||
                         error?.error ||
                         (typeof error === 'string' ? error : 'Failed to update password');

    if (errorMessage.includes('Current password is incorrect')) {
      setPasswordErrors({ currentPassword: 'Current password is incorrect' });
    } else {
      setPasswordErrors({ general: errorMessage });
    }
  }
};

  const handleSave = () => {
    // Check if we're in the security section and need to change password
    if (activeSection === 2 && 
        (settings.currentPassword || settings.newPassword || settings.confirmPassword)) {
      handlePasswordChange();
      return;
    }
    
    setSaveStatus('saving');
    // Simulate API call for other settings
    setTimeout(() => {
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 1500);
  };

  const handleReset = () => {
    setSettings({
      emailNotifications: true,
      pushNotifications: false,
      weeklyReports: true,
      candidateUpdates: true,
      systemAlerts: true,
      autoBackup: true,
      twoFactorAuth: false,
      sessionTimeout: '30',
      language: 'en',
      timezone: 'UTC-5',
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setPasswordErrors({});
    setPasswordSuccess(false);
  };

  const settingSections = [
    // {
    //   title: 'Profile Settings',
    //   icon: UserIcon,
    //   items: [
    //     {
    //       label: 'Full Name',
    //       type: 'input',
    //       value: user?.name || '',
    //       key: 'fullName',
    //     },
    //     {
    //       label: 'Email Address',
    //       type: 'input',
    //       value: user?.email || '',
    //       key: 'email',
    //     },
    //     {
    //       label: 'Role',
    //       type: 'select',
    //       value: user?.role || 'hr',
    //       key: 'role',
    //       options: [
    //         { value: 'admin', label: 'Administrator' },
    //         { value: 'recruiter', label: 'Recruiter' },
    //         { value: 'hr', label: 'HR Manager' },
    //       ],
    //     },
    //   ],
    // },
    // {
    //   title: 'Notification Preferences',
    //   icon: BellIcon,
    //   items: [
    //     {
    //       label: 'Email Notifications',
    //       type: 'toggle',
    //       value: settings.emailNotifications,
    //       key: 'emailNotifications',
    //       description: 'Receive notifications via email',
    //     },
    //     {
    //       label: 'Push Notifications',
    //       type: 'toggle',
    //       value: settings.pushNotifications,
    //       key: 'pushNotifications',
    //       description: 'Browser push notifications',
    //     },
    //     {
    //       label: 'Weekly Reports',
    //       type: 'toggle',
    //       value: settings.weeklyReports,
    //       key: 'weeklyReports',
    //       description: 'Weekly recruitment summary reports',
    //     },
    //     {
    //       label: 'Candidate Updates',
    //       type: 'toggle',
    //       value: settings.candidateUpdates,
    //       key: 'candidateUpdates',
    //       description: 'Notifications for candidate status changes',
    //     },
    //     {
    //       label: 'System Alerts',
    //       type: 'toggle',
    //       value: settings.systemAlerts,
    //       key: 'systemAlerts',
    //       description: 'Important system notifications',
    //     },
    //   ],
    // },
    {
      title: 'Security Settings',
      icon: ShieldCheckIcon,
      items: [
        // {
        //   label: 'Two-Factor Authentication',
        //   type: 'toggle',
        //   value: settings.twoFactorAuth,
        //   key: 'twoFactorAuth',
        //   description: 'Add an extra layer of security to your account',
        // },
        // {
        //   label: 'Session Timeout',
        //   type: 'select',
        //   value: settings.sessionTimeout,
        //   key: 'sessionTimeout',
        //   options: [
        //     { value: '15', label: '15 minutes' },
        //     { value: '30', label: '30 minutes' },
        //     { value: '60', label: '1 hour' },
        //     { value: '120', label: '2 hours' },
        //   ],
        // },
        // {
        //   label: 'Auto Backup',
        //   type: 'toggle',
        //   value: settings.autoBackup,
        //   key: 'autoBackup',
        //   description: 'Automatically backup your data',
        // },
        {
          label: 'Change Password',
          type: 'password',
          description: 'Update your account password',
        },
      ],
    },
    {
      title: 'Appearance',
      icon: PaintBrushIcon,
      items: [
        {
          label: 'Theme',
          type: 'custom',
          component: <ThemeToggle />,
          description: 'Switch between light and dark themes',
        },
        // {
        //   label: '3D Animations',
        //   type: 'toggle',
        //   value: animations3D,
        //   key: 'animations3D',
        //   description: 'Enable 3D animations and effects',
        //   onChange: () => dispatch(toggle3DAnimations()),
        // },
      ],
    },
    // {
    //   title: 'System Preferences',
    //   icon: GlobeAltIcon,
    //   items: [
    //     {
    //       label: 'Language',
    //       type: 'select',
    //       value: settings.language,
    //       key: 'language',
    //       options: [
    //         { value: 'en', label: 'English' },
    //         { value: 'es', label: 'Spanish' },
    //         { value: 'fr', label: 'French' },
    //         { value: 'de', label: 'German' },
    //       ],
    //     },
    //     {
    //       label: 'Timezone',
    //       type: 'select',
    //       value: settings.timezone,
    //       key: 'timezone',
    //       options: [
    //         { value: 'UTC-8', label: 'Pacific Time (UTC-8)' },
    //         { value: 'UTC-5', label: 'Eastern Time (UTC-5)' },
    //         { value: 'UTC+0', label: 'Greenwich Mean Time (UTC+0)' },
    //         { value: 'UTC+1', label: 'Central European Time (UTC+1)' },
    //       ],
    //     },
    //   ],
    // },
  ];

  const isDarkMode = theme === 'dark';

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        theme === 'dark'
          ? 'bg-gradient-to-br from-[#0B0E11] to-[#111418] text-white'
          : 'bg-gradient-to-br from-slate-50 to-blue-50 text-gray-900'
      } p-6`}
    >
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8"
      >
        <div>
          <h1
         className="font-bold text-3xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
          >
            Settings
          </h1>
          <p
            className={`text-md ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}
          >
            Manage your account preferences and system settings.
          </p>
        </div>
      </motion.div>

      <div className="flex flex-col lg:flex-row gap-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1">
          <div className="space-y-4">
            {settingSections.map((section, sectionIndex) => (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: sectionIndex * 0.1 }}
                className={`rounded-xl overflow-hidden ${
                  isDarkMode
                    ? 'bg-gray-800 border border-gray-700 shadow-lg'
                    : 'bg-white border border-gray-200 shadow-md'
                }`}
              >
                <motion.div
                  className={`flex items-center justify-between p-4 cursor-pointer border-b ${
                    isDarkMode ? 'border-gray-700' : 'border-gray-200'
                  }`}
                  onClick={() => toggleSection(sectionIndex)}
                >
                  <div className="flex items-center">
                    <section.icon className="w-5 h-5 mr-3 text-indigo-500" />
                    <h2
                      className={`text-lg font-medium ${
                        isDarkMode ? 'text-white' : 'text-gray-900'
                      }`}
                    >
                      {section.title}
                    </h2>
                  </div>
                  {activeSection === sectionIndex ? (
                    <ChevronUpIcon className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronDownIcon className="w-4 h-4 text-gray-400" />
                  )}
                </motion.div>
                 <AnimatePresence>
                  {activeSection === sectionIndex && (
                    <motion.div
                      key={`settings-section-content-${sectionIndex}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 space-y-4">
                        {section.items.map((item, itemIndex) => (
                          <motion.div
                            key={item.key || itemIndex}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: itemIndex * 0.05 }}
                            className="flex items-center justify-between gap-4"
                          >
                            <div className="flex-1">
                              <label
                                className={`block text-sm font-medium ${
                                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                                }`}
                              >
                                {item.label}
                              </label>
                              {item.description && (
                                <p
                                  className={`text-xs mt-1 ${
                                    isDarkMode ? 'text-gray-500' : 'text-gray-600'
                                  }`}
                                >
                                  {item.description}
                                </p>
                              )}
                            </div>

                            <div className="w-48 flex justify-end">
                              {/* Other setting types remain the same */}
                              
                              {item.type === 'password' && item.label === 'Change Password' && (
                                <div className="w-full space-y-3">
                                  <div className="relative">
                                    <input
                                      type={showCurrentPassword ? 'text' : 'password'}
                                      placeholder="Current Password"
                                      value={settings.currentPassword}
                                      onChange={(e) =>
                                        handleSettingChange('currentPassword', e.target.value)
                                      }
                                      className={`w-full px-3 py-1.5 pr-10 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                                        isDarkMode
                                          ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500'
                                          : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                                      } ${passwordErrors.currentPassword ? 'border-red-500' : ''}`}
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setShowCurrentPassword(!showCurrentPassword)
                                      }
                                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-500"
                                    >
                                      {showCurrentPassword ? (
                                        <EyeSlashIcon className="w-4 h-4" />
                                      ) : (
                                        <EyeIcon className="w-4 h-4" />
                                      )}
                                    </button>
                                  </div>
                                  {passwordErrors.currentPassword && (
                                    <p className="text-red-500 text-xs mt-1">{passwordErrors.currentPassword}</p>
                                  )}

                                  <div className="relative">
                                    <input
                                      type={showNewPassword ? 'text' : 'password'}
                                      placeholder="New Password"
                                      value={settings.newPassword}
                                      onChange={(e) =>
                                        handleSettingChange('newPassword', e.target.value)
                                      }
                                      className={`w-full px-3 py-1.5 pr-10 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                                        isDarkMode
                                          ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500'
                                          : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                                      } ${passwordErrors.newPassword ? 'border-red-500' : ''}`}
                                    />
                                    <button
                                      type="button"
                                      onClick={() => setShowNewPassword(!showNewPassword)}
                                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-500"
                                    >
                                      {showNewPassword ? (
                                        <EyeSlashIcon className="w-4 h-4" />
                                      ) : (
                                        <EyeIcon className="w-4 h-4" />
                                      )}
                                    </button>
                                  </div>
                                  {passwordErrors.newPassword && (
                                    <p className="text-red-500 text-xs mt-1">{passwordErrors.newPassword}</p>
                                  )}

                                  <div className="relative">
                                    <input
                                      type={showConfirmPassword ? 'text' : 'password'}
                                      placeholder="Confirm Password"
                                      value={settings.confirmPassword}
                                      onChange={(e) =>
                                        handleSettingChange('confirmPassword', e.target.value)
                                      }
                                      className={`w-full px-3 py-1.5 pr-10 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                                        isDarkMode
                                          ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500'
                                          : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                                      } ${passwordErrors.confirmPassword ? 'border-red-500' : ''}`}
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setShowConfirmPassword(!showConfirmPassword)
                                      }
                                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-500"
                                    >
                                      {showConfirmPassword ? (
                                        <EyeSlashIcon className="w-4 h-4" />
                                      ) : (
                                        <EyeIcon className="w-4 h-4" />
                                      )}
                                    </button>
                                  </div>
                                  {passwordErrors.confirmPassword && (
                                    <p className="text-red-500 text-xs mt-1">{passwordErrors.confirmPassword}</p>
                                  )}
                                  
                                  {passwordErrors.general && (
                                    <p className="text-red-500 text-xs mt-1">{passwordErrors.general}</p>
                                  )}
                                  
                                  {passwordSuccess && (
                                    <p className="text-green-500 text-xs mt-1 flex items-center">
                                      <CheckCircleIcon className="w-4 h-4 mr-1" />
                                      Password updated successfully!
                                    </p>
                                  )}
                                </div>
                              )}

                              {item.type === 'custom' && item.component}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
            
            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col sm:flex-row justify-end gap-4 mt-6"
            >
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleReset}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors border flex items-center justify-center ${
                  isDarkMode
                    ? 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600'
                    : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                }`}
              >
                <ArrowPathIcon className="w-4 h-4 mr-2" />
                Reset
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleSave}
                disabled={saveStatus === 'saving'}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-full font-semibold text-sm hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg flex items-center justify-center disabled:opacity-75 disabled:cursor-not-allowed"
              >
                {saveStatus === 'saving' ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Saving...
                  </>
                ) : saveStatus === 'saved' ? (
                  <>
                    <CheckCircleIcon className="w-4 h-4 mr-1" />
                    Saved!
                  </>
                ) : (
                  'Save Changes'
                )}
              </motion.button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Settings;