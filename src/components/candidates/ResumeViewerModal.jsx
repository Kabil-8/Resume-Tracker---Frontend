import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector } from 'react-redux';
import {
  XMarkIcon,
  ArrowTopRightOnSquareIcon,
  ArrowDownTrayIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';

/**
 * ResumeViewerModal
 * Props:
 *   isOpen   – boolean
 *   onClose  – () => void
 *   resumeUrl – string  (can be relative /uploads/... or full http://...)
 *   candidateName – string
 */
const ResumeViewerModal = ({ isOpen, onClose, resumeUrl, candidateName }) => {
  const { theme } = useSelector((state) => state.ui);
  const [iframeError, setIframeError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  if (!isOpen) return null;

  // Normalise URL — if it's an absolute localhost:5000 URL, strip origin so Vite proxy works
  const normalised = resumeUrl
    ? resumeUrl.replace(/^http:\/\/localhost:5000/, '')
    : null;

  const isPdf = normalised && normalised.toLowerCase().endsWith('.pdf');

  const handleOpenInTab = () => window.open(normalised || resumeUrl, '_blank');

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="resume-viewer-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] overflow-hidden"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 z-0"
          />

          {/* Modal */}
          <div className="relative z-10 flex items-center justify-center h-full p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className={`relative w-full max-w-5xl h-[90vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${
                theme === 'dark'
                  ? 'bg-gray-900 border-white/20'
                  : 'bg-white border-gray-200'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div
                className={`flex items-center justify-between px-5 py-4 border-b flex-shrink-0 ${
                  theme === 'dark' ? 'border-white/10 bg-gray-800/80' : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-lg shadow-red-500/30">
                    <DocumentTextIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className={`font-semibold text-sm ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      Resume
                    </p>
                    <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      {candidateName}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleOpenInTab}
                    className={`p-2 rounded-xl border flex items-center gap-2 text-sm font-medium transition-colors ${
                      theme === 'dark'
                        ? 'border-gray-700 bg-gray-800 hover:bg-gray-700 text-gray-200'
                        : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700 shadow-sm'
                    }`}
                  >
                    Open in Tab
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05, rotate: 90 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    onClick={onClose}
                    className={`p-2 rounded-xl transition-colors ${
                      theme === 'dark' ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
                    }`}
                  >
                    <XMarkIcon className="w-5 h-5" />
                  </motion.button>
                </div>
              </div>

              {/* Body */}
              <div className={`flex-1 relative ${theme === 'dark' ? 'bg-gray-950/50' : 'bg-gray-50'}`}>
                {isLoading && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                    <div className="relative w-12 h-12">
                      <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20" />
                      <div className="absolute inset-0 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
                    </div>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      Loading resume preview...
                    </p>
                  </div>
                )}

                {iframeError || !normalised ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mb-4">
                      <ExclamationTriangleIcon className="w-8 h-8 text-red-500" />
                    </div>
                    <h3 className={`text-lg font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      Preview Unavailable
                    </h3>
                    <p className={`text-sm max-w-md mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      This file format cannot be previewed directly in the browser, or the preview failed to load.
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleOpenInTab}
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium text-sm hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-600/20"
                    >
                      Download & View File
                    </motion.button>
                  </div>
                ) : (
                  <>
                    {!isPdf && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-black/5 z-10 backdrop-blur-[1px]">
                        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-4">
                          <InformationCircleIcon className="w-8 h-8 text-amber-500" />
                        </div>
                        <h3 className={`text-lg font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          Office Document
                        </h3>
                        <p className={`text-sm max-w-md mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                          Word documents cannot always be fully previewed. For the best experience, open in a new tab to download.
                        </p>
                        <div className="flex gap-3">
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleOpenInTab}
                            className="px-5 py-2.5 rounded-xl bg-amber-600 text-white font-medium text-sm hover:bg-amber-700 transition-colors shadow-lg"
                          >
                            Open / Download
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setIframeError(true)}
                            className={`px-5 py-2.5 rounded-xl border font-medium text-sm transition-colors ${
                              theme === 'dark'
                                ? 'border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700'
                                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            Try Preview Anyway
                          </motion.button>
                        </div>
                      </div>
                    )}
                    <iframe
                      src={
                        isPdf
                          ? normalised
                          : `https://docs.google.com/gview?url=${encodeURIComponent(normalised)}&embedded=true`
                      }
                      title="Resume Preview"
                      className="w-full h-full border-0"
                      onLoad={() => setIsLoading(false)}
                      onError={() => {
                        setIsLoading(false);
                        setIframeError(true);
                      }}
                    />
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ResumeViewerModal;
