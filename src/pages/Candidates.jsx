import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { 
  ViewColumnsIcon, 
  Squares2X2Icon, 
  ListBulletIcon, 
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon,
  ArrowPathIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  PaperClipIcon,
  UserCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/outline';
import CandidateCard from '../components/candidates/CandidateCard';
import CandidateFilters from '../components/candidates/CandidateFilters';
import CandidateProfile from '../components/candidates/CandidateProfile';
import KanbanBoard from '../components/kanban/KanbanBoard';
import ResumeUpload from '../components/resume/ResumeUpload';

const Candidates = () => {
  const dispatch = useDispatch();
  const { candidates, filteredCandidates, loading, selectedCandidate } = useSelector((state) => state.candidates);
  const { currentView, theme } = useSelector((state) => state.ui);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const sortDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target)) {
        setShowSortDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!currentView) {
      dispatch({ type: 'ui/setCurrentView', payload: 'grid' });
    }
  }, [currentView, dispatch]);

  // Update items per page based on view
  useEffect(() => {
    switch(currentView) {
      case 'grid':
        setItemsPerPage(12);
        break;
      case 'list':
        setItemsPerPage(10);
        break;
      case 'kanban':
        setItemsPerPage(20); // Higher for kanban since it's horizontal
        break;
      default:
        setItemsPerPage(12);
    }
    setCurrentPage(1); // Reset to first page when view changes
  }, [currentView]);

  const sortedCandidates = useMemo(() => {
    if (!filteredCandidates) return [];

    return [...filteredCandidates]
      .filter(candidate => 
        candidate.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        candidate.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        candidate.skills?.some(skill => 
          skill.toLowerCase().includes(searchQuery.toLowerCase())
        )
      )
      .sort((a, b) => {
        let aValue, bValue;
        if (sortBy === 'experience') {
          aValue = parseFloat(a.experience) || 0;
          bValue = parseFloat(b.experience) || 0;
        } else if (sortBy === 'appliedDate') {
          aValue = new Date(a.appliedDate).getTime();
          bValue = new Date(b.appliedDate).getTime();
        } else {
          aValue = a[sortBy]?.toString().toLowerCase() || '';
          bValue = b[sortBy]?.toString().toLowerCase() || '';
        }
        
        if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
  }, [filteredCandidates, searchQuery, sortBy, sortOrder]);

  // Pagination calculations
  const totalItems = sortedCandidates.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const paginatedCandidates = sortedCandidates.slice(startIndex, endIndex);

  // Reset to first page when filters/search change
  useEffect(() => {
    setCurrentPage(1);
  }, [sortedCandidates.length, searchQuery]);

  const handleSetSelectedCandidate = (candidate) => {
    dispatch({ type: 'candidates/setSelectedCandidate', payload: candidate });
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    // Scroll to top when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const PaginationControls = () => {
    if (totalPages <= 1) return null;

    const getPageNumbers = () => {
      const pages = [];
      const maxVisiblePages = 5;
      
      let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
      let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
      
      if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
      }
      
      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }
      
      return pages;
    };

    return (
      <div className={`flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 p-4 rounded-xl ${
        theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200 shadow-md'
      }`}>
        <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
          Showing <span className="font-semibold">{startIndex + 1}</span> to{' '}
          <span className="font-semibold">{endIndex}</span> of{' '}
          <span className="font-semibold">{totalItems}</span> candidates
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Items per page selector */}
          <div className="flex items-center space-x-2 mr-4">
            <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Show:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className={`text-sm border rounded-lg px-2 py-1 focus:ring-2 focus:ring-indigo-500 focus:outline-none ${
                theme === 'dark' 
                  ? 'bg-gray-700 border-gray-600 text-white' 
                  : 'bg-white border-gray-300 text-gray-700'
              }`}
            >
              <option value={8}>8</option>
              <option value={12}>12</option>
              <option value={24}>24</option>
              <option value={50}>50</option>
            </select>
          </div>

          {/* Previous button */}
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`p-2 rounded-lg transition-colors ${
              currentPage === 1
                ? 'opacity-50 cursor-not-allowed text-gray-400'
                : `hover:bg-indigo-500 hover:text-white ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`
            }`}
          >
            <ChevronLeftIcon className="w-5 h-5" />
          </button>

          {/* Page numbers */}
          <div className="flex space-x-1">
            {getPageNumbers().map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                  currentPage === page
                    ? 'bg-indigo-500 text-white'
                    : `hover:bg-indigo-500/20 ${
                        theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-indigo-700'
                      }`
                }`}
              >
                {page}
              </button>
            ))}
          </div>

          {/* Next button */}
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`p-2 rounded-lg transition-colors ${
              currentPage === totalPages
                ? 'opacity-50 cursor-not-allowed text-gray-400'
                : `hover:bg-indigo-500 hover:text-white ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`
            }`}
          >
            <ChevronRightIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  };

  const ViewToggle = () => (
    <div className={`flex rounded-full overflow-hidden p-1 transition-colors ${
      theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'
    }`}>
      {[
        { view: 'grid', icon: Squares2X2Icon, label: 'Grid' },
        { view: 'list', icon: ListBulletIcon, label: 'List' },
        { view: 'kanban', icon: ViewColumnsIcon, label: 'Kanban' },
      ].map(({ view, icon: Icon }) => (
        <motion.button
          key={view}
          whileTap={{ scale: 0.95 }}
          onClick={() => dispatch({ type: 'ui/setCurrentView', payload: view })}
          className={`flex-1 px-3 py-2 text-sm font-medium rounded-full transition-all ${
            currentView === view
              ? 'bg-white shadow-sm ring-1 ring-black/5 text-gray-900 dark:bg-gray-700 dark:text-white dark:ring-white/10'
              : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
          }`}
        >
          <Icon className="w-5 h-5 mx-auto" />
        </motion.button>
      ))}
    </div>
  );

  const SortDropdown = () => {
    const sortOptions = [
      { value: 'name-asc', label: 'Name (A-Z)' },
      { value: 'name-desc', label: 'Name (Z-A)' },
      { value: 'appliedDate-desc', label: 'Date (Newest)' },
      { value: 'appliedDate-asc', label: 'Date (Oldest)' },
      { value: 'experience-desc', label: 'Experience (High to Low)' },
      { value: 'experience-asc', label: 'Experience (Low to High)' },
    ];
    const currentOption = sortOptions.find(opt => opt.value === `${sortBy}-${sortOrder}`);

    return (
      <div className="relative z-20" ref={sortDropdownRef}>
        <button
          onClick={() => setShowSortDropdown(!showSortDropdown)}
          className={`flex items-center w-full px-3 py-1.5 rounded-full border text-sm focus:ring-2 focus:ring-indigo-500/50 focus:outline-none transition-colors ${
            theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700' : 'bg-white border-gray-300 text-gray-700 shadow-sm hover:bg-gray-100'
          }`}
        >
          <span>{currentOption?.label || 'Sort by'}</span>
          {showSortDropdown ? <ChevronUpIcon className="w-4 h-4 ml-2" /> : <ChevronDownIcon className="w-4 h-4 ml-2" />}
        </button>

        <AnimatePresence>
          {showSortDropdown && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`absolute top-full mt-2 w-max rounded-lg shadow-lg ${
                theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
              }`}
            >
              <div className="py-1">
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      const [selectedSortBy, selectedSortOrder] = option.value.split('-');
                      setSortBy(selectedSortBy);
                      setSortOrder(selectedSortOrder);
                      setShowSortDropdown(false);
                    }}
                    className={`block w-full text-left px-4 py-2 text-sm transition-colors ${
                      theme === 'dark'
                        ? 'text-gray-200 hover:bg-gray-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    } ${
                      `${sortBy}-${sortOrder}` === option.value
                        ? 'bg-indigo-500/10 text-indigo-500 font-semibold dark:bg-indigo-500/20 dark:text-indigo-400'
                        : ''
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className={`rounded-xl p-12 text-center ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200 shadow-md'}`}>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="text-indigo-500 mx-auto w-10 h-10 mb-4"
          >
            <ArrowPathIcon />
          </motion.div>
          <p className={`font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-800'}`}>Loading candidates...</p>
        </div>
      );
    }
    
    if (currentView === 'kanban') {
      return (
        <>
          <KanbanBoard candidates={paginatedCandidates} />
          <PaginationControls />
        </>
      );
    }

    const hasCandidates = paginatedCandidates.length > 0;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-700'}`}>
            Showing <span className="font-semibold text-base">{startIndex + 1}-{endIndex}</span> of{' '}
            <span className="font-semibold text-base">{sortedCandidates.length}</span>{' '}
            {sortedCandidates.length === 1 ? 'candidate' : 'candidates'}
          </p>
          <div className="flex items-center space-x-2">
            <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Sort by:</span>
            <SortDropdown />
          </div>
        </div>

        {hasCandidates ? (
          currentView === 'list' ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`rounded-xl overflow-hidden ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200 shadow-md'}`}
            >
              <ul className={`divide-y ${theme === 'dark' ? 'divide-gray-700' : 'divide-gray-200'}`}>
                {paginatedCandidates.map((candidate) => (
                  <motion.li
                    key={candidate._id || candidate.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`px-4 md:px-6 py-4 transition-colors cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-700/50' : 'hover:bg-gray-50'}`}
                    onClick={() => handleSetSelectedCandidate(candidate)}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg bg-gradient-to-r from-indigo-500 to-purple-600">
                        {candidate.avatar ? (
                          <img src={candidate.avatar} alt={candidate.name} className="w-full h-full object-cover rounded-full" />
                        ) : (
                          candidate.name.charAt(0)
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`font-medium truncate ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{candidate.name}</p>
                        <p className={`text-sm truncate ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>{candidate.email}</p>
                      </div>
                      <div className="flex-shrink-0 hidden md:block text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${
                          candidate.status.toLowerCase() === 'shortlisted' ? 'bg-green-100 text-green-800 border-green-200 dark:bg-green-500/20 dark:text-green-400 dark:border-green-500/40' :
                           candidate.status.toLowerCase() === 'applied' ? 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-400 dark:border-indigo-500/40' :
                            candidate.status.toLowerCase() === 'on hold' ? 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-500/20 dark:text-gray-400 dark:border-gray-500/40' :
                             candidate.status.toLowerCase() === 'withdrawn' ? 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-500/20 dark:text-orange-400 dark:border-orange-500/40' :
                          candidate.status.toLowerCase() === 'rejected' ? 'bg-red-100 text-red-800 border-red-200 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/40' :
                           candidate.status.toLowerCase() === 'interview scheduled' ? 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-500/20 dark:text-purple-400 dark:border-purple-500/40' :
                            candidate.status.toLowerCase() === 'hired' ? 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-500/40' :
                           candidate.status.toLowerCase() === 'pending' ? 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-500/20 dark:text-yellow-400 dark:border-yellow-500/40':
                          'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-400 dark:border-indigo-500/40'

                        }`}>
                          {candidate.status}
                        </span>
                      </div>
                      <div className="flex-shrink-0 hidden lg:block text-sm w-24 text-right">
                        <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{candidate.experience || 0} years</p>
                        <p className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>{candidate.location}</p>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                <AnimatePresence>
                  {paginatedCandidates.map((candidate) => (
                    <motion.div
                      key={candidate._id || candidate.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <CandidateCard 
                        candidate={candidate} 
                        onView={() => handleSetSelectedCandidate(candidate)}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </>
          )
        ) : (
          <div className={`rounded-xl p-12 text-center ${theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200 shadow-md'}`}>
            <p className={`text-lg font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-800'}`}>
              No candidates found
            </p>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-600'}`}>
              Try adjusting your search or filters.
            </p>
          </div>
        )}

        <PaginationControls />
      </div>
    );
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gradient-to-br from-[#0B0E11] to-[#111418] text-white' 
        : 'bg-gradient-to-br from-slate-50 to-blue-50 text-gray-900'
    } p-6`}> 
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8"
      >
        <div>
          <h1 className="font-bold text-3xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Candidate Pipeline
          </h1>
          <p className={`text-md ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Manage your talent pool and track applications.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowUploadModal(true)}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-full font-semibold text-sm hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Add Candidate</span>
          </motion.button>
          <ViewToggle />
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col md:flex-row items-center gap-4 mb-8"
      >
        <div className={`relative flex-1 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-gray-800' : 'bg-white shadow-sm'}`}>
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search by name ..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`block w-full pl-12 pr-4 py-2 border-0 rounded-full focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors duration-200 text-sm ${
              theme === 'dark' ? 'bg-gray-800 text-white placeholder-gray-500' : 'bg-white text-gray-900 placeholder-gray-500'
            }`}
          />
        </div>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowFilters(!showFilters)}
          className={`p-3 rounded-full border transition-colors ${
            theme === 'dark'
              ? 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'
              : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-100 shadow-sm'
          } ${showFilters ? 'ring-2 ring-blue-500' : ''}`}
        >
          <FunnelIcon className="w-5 h-5" />
        </motion.button>
      </motion.div>

      <div className="flex flex-col lg:flex-row gap-6">
        <AnimatePresence>
          {showFilters && (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="lg:w-80 flex-shrink-0"
            >
              <div className={`rounded-2xl overflow-hidden sticky top-8 ${theme === 'dark' ? 'bg-gray-800 border border-gray-700 shadow-lg' : 'bg-white border border-gray-200 shadow-md'}`}>
                <div className={`flex justify-between items-center p-4 border-b ${theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'}`}>
                  <h3 className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Filters</h3>
                  <button onClick={() => setShowFilters(false)} className={`p-1 rounded-md transition-colors ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                    <XMarkIcon className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-4">
                  <CandidateFilters />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex-1"
        >
          {renderContent()}
        </motion.div>
      </div>

      <CandidateProfile 
        isOpen={!!selectedCandidate} 
        onClose={() => dispatch({ type: 'candidates/setSelectedCandidate', payload: null })}
      />

      <AnimatePresence>
        {showUploadModal && (
          <ResumeUpload
            key="resume-upload-modal"
            isOpen={showUploadModal}
            onClose={() => setShowUploadModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Candidates;