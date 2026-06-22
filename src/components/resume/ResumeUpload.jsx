import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { useDispatch, useSelector } from 'react-redux';
import {
  CloudArrowUpIcon,
  DocumentTextIcon,
  XMarkIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from '@heroicons/react/24/outline';
import { addNewCandidate } from '../../store/slices/candidateSlice';
import { addNotification } from '../../store/slices/notificationSlice';
import toast from 'react-hot-toast';

const ResumeUpload = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const { theme } = useSelector((state) => state.ui);
  const [activeTab, setActiveTab] = useState('basic');
  const [expandedSections, setExpandedSections] = useState({
    basic: true,
    contact: false,
    work: false,
    education: false,
    skills: false,
    application: false,
    preferences: false
  });

  const [formData, setFormData] = useState({
    // Basic Info
    candidateId: '',
    name: '',
    role: '',
    location: '',
    experience: 0,
    status: 'Pending',
    resume: '',
    profileImage: null,
    coverLetter: '',
    source: 'Other',
    referralName: '',
    referralEmail: '',

    // Contact Info
    email: '',
    phone: '',
    alternatePhone: '',
    linkedIn: '',
    github: '',
    portfolio: '',
    address: {
      street: '',
      city: '',
      state: '',
      country: '',
      zipCode: ''
    },
    socialMedia: {
      twitter: '',
      facebook: '',
      instagram: ''
    },

    // Work Experience
    currentCompany: '',
    currentPosition: '',
    previousCompanies: '',
    totalExperience: {
      years: 0,
      months: 0
    },
    noticePeriod: '30 days',

    // Education
    education: [{
      degree: '',
      institution: '',
      location: '',
      passingYear: '',
      grade: '',
      fieldOfStudy: '',
      description: ''
    }],

    // Skills
    keySkills: '',
    technicalSkills: '',
    softSkills: '',
    tools: '',

    // Application Details
    appliedDate: '',
    screeningScore: '',
    assignedRecruiter: '',
    recruiterNotes: '',
    rejectionReason: '',
    priority: 'Medium',

    // Preferences
    expectedSalary: '',
    currentSalary: '',
    salaryCurrency: 'USD',
    employmentType: 'Full-time',
    availability: 'Immediate',
    preferredLocation: '',
    workAuthorization: 'Citizen',
    remoteWorkPreference: 'Flexible',
    travelWillingness: 'None',

    // Additional
    summary: '',
    tags: ''
  });

  const [uploadedFile, setUploadedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setUploadedFile(file);
      toast.success('Resume uploaded successfully!');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Check if it's an education field first
    if (name.startsWith('education.')) {
      const parts = name.split('.');
      if (parts.length === 3) {
        const index = parseInt(parts[1]);
        const field = parts[2];
        
        setFormData(prev => {
          const updatedEducation = [...prev.education];
          updatedEducation[index] = {
            ...updatedEducation[index],
            [field]: value
          };
          
          return {
            ...prev,
            education: updatedEducation
          };
        });
        return;
      }
    }
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : 
                (name === 'experience' || name === 'screeningScore') ? parseInt(value) || 0 : value,
      }));
    }
  };

  const addEducationField = () => {
    setFormData(prev => ({
      ...prev,
      education: [...prev.education, {
        degree: '',
        institution: '',
        location: '',
        passingYear: '',
        grade: '',
        fieldOfStudy: '',
        description: ''
      }]
    }));
  };

  const removeEducationField = (index) => {
    if (formData.education.length <= 1) return;
    
    setFormData(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };
const handleSubmit = async (e) => {
  e.preventDefault();
  if (!uploadedFile) {
    toast.error('Please upload a resume file');
    return;
  }

  // Validate required fields
  if (!formData.name || !formData.role || !formData.location || !formData.email || !formData.phone) {
    toast.error('Please fill in all required fields (Name, Role, Location, Email, Phone)');
    return;
  }

  setIsSubmitting(true);

  try {
    const parseSalary = (val) => {
      if (!val) return null;
      return parseFloat(val.replace(/[^0-9.]/g, ""));
    };

    // Sanitize phone: keep only digits and a leading '+'
    const sanitizePhone = (ph) => {
      if (!ph) return '';
      return ph.replace(/[^\d+]/g, '');
    };

    // Filter education: only include entries that have at least degree AND institution
    const validEducation = formData.education.filter(
      (edu) => edu.degree && edu.degree.trim() && edu.institution && edu.institution.trim()
    );

    // ── Step 1: Upload the resume file to the backend ──────────────────
    const candidateId = "CAND-" + Math.random().toString(36).substr(2, 9).toUpperCase();

    const fileFormData = new FormData();
    fileFormData.append('candidateId', candidateId);
    fileFormData.append('file', uploadedFile);

    toast.loading('Uploading resume...', { id: 'upload-toast' });

    const uploadRes = await fetch('/api/upload', {
      method: 'POST',
      body: fileFormData,
    });

    if (!uploadRes.ok) {
      const errData = await uploadRes.json().catch(() => ({}));
      throw new Error(errData.error || 'Resume upload failed');
    }

    const uploadData = await uploadRes.json();
    // Use a relative /uploads/... path so it works via the Vite proxy in dev
    // and resolves correctly in production when served from the same origin
    const resumeUrl = uploadData.fileUrl.replace('http://localhost:5000', '');

    toast.dismiss('upload-toast');
    // ───────────────────────────────────────────────────────────────────

    const newCandidate = {
      candidateId,
      name: formData.name,
      email: formData.email,
      role: formData.role,
      phone: sanitizePhone(formData.phone),
      location: formData.location,
      experience: formData.experience,
      status: formData.status || 'Applied',
      resume: resumeUrl,
      profileImage: `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&size=200&background=random`,
      coverLetter: formData.coverLetter,
      source: formData.source,
      referralName: formData.referralName,
      referralEmail: formData.referralEmail,
      // Contact Info
      alternatePhone: sanitizePhone(formData.alternatePhone),
      linkedIn: formData.linkedIn,
      github: formData.github,
      portfolio: formData.portfolio,
      address: formData.address,
      // Work Experience
      currentCompany: formData.currentCompany,
      currentPosition: formData.currentPosition,
      previousCompanies: formData.previousCompanies ? formData.previousCompanies.split(',').map(company => company.trim()) : [],
      totalExperience: formData.totalExperience,
      noticePeriod: formData.noticePeriod,
      // Education — only valid (non-empty) entries
      education: validEducation,
      // Skills
      keySkills: formData.keySkills ? formData.keySkills.split(',').map(skill => skill.trim()).filter(Boolean) : [],
      technicalSkills: formData.technicalSkills
        ? formData.technicalSkills.split(',').map(skill => ({
            name: skill.trim(),
            proficiency: 'Intermediate',
            yearsOfExperience: 0
          })).filter(s => s.name)
        : [],
      softSkills: formData.softSkills ? formData.softSkills.split(',').map(skill => skill.trim()).filter(Boolean) : [],
      tools: formData.tools ? formData.tools.split(',').map(skill => skill.trim()).filter(Boolean) : [],
      // Application Details
      appliedDate: new Date().toISOString().split('T')[0],
      screeningScore: formData.screeningScore || undefined,
      assignedRecruiter: formData.assignedRecruiter,
      recruiterNotes: formData.recruiterNotes,
      rejectionReason: formData.rejectionReason,
      priority: formData.priority,
      // Preferences
      expectedSalary: parseSalary(formData.expectedSalary),
      currentSalary: parseSalary(formData.currentSalary),
      salaryCurrency: formData.salaryCurrency,
      employmentType: formData.employmentType,
      availability: formData.availability,
      preferredLocation: formData.preferredLocation ? formData.preferredLocation.split(',').map(loc => loc.trim()).filter(Boolean) : [],
      workAuthorization: formData.workAuthorization,
      remoteWorkPreference: formData.remoteWorkPreference,
      travelWillingness: formData.travelWillingness,
      // Additional
      summary: formData.summary,
      tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(Boolean) : [],
    };

    // ── Step 2: Save candidate to database ────────────────────────────
    await dispatch(addNewCandidate(newCandidate)).unwrap();

    dispatch(addNotification({
      type: 'success',
      title: 'New Application Received',
      message: `${formData.name} has applied for a position.`,
    }));

    toast.success('Candidate added successfully!');
    onClose();
    resetForm();
  } catch (error) {
    toast.dismiss('upload-toast');
    console.error('Error adding candidate:', error);
    toast.error(error.message || 'Failed to add candidate. Please try again.');
  } finally {
    setIsSubmitting(false);
  }
};



  const resetForm = () => {
    setFormData({
      candidateId: '',
      name: '',
      role: '',
      location: '',
      experience: 0,
      status: 'Pending',
      resume: '',
      profileImage: null,
      coverLetter: '',
      source: 'Other',
      referralName: '',
      referralEmail: '',
      email: '',
      phone: '',
      alternatePhone: '',
      linkedIn: '',
      github: '',
      portfolio: '',
      address: {
        street: '',
        city: '',
        state: '',
        country: '',
        zipCode: ''
      },
      socialMedia: {
        twitter: '',
        facebook: '',
        instagram: ''
      },
      currentCompany: '',
      currentPosition: '',
      previousCompanies: '',
      totalExperience: {
        years: 0,
        months: 0
      },
      noticePeriod: '30 days',
      education: [{
        degree: '',
        institution: '',
        location: '',
        passingYear: '',
        grade: '',
        fieldOfStudy: '',
        description: ''
      }],
      keySkills: '',
      technicalSkills: '',
      softSkills: '',
      tools: '',
      appliedDate: '',
      screeningScore: '',
      assignedRecruiter: '',
      recruiterNotes: '',
      rejectionReason: '',
      priority: 'Medium',
      expectedSalary: '',
      currentSalary: '',
      salaryCurrency: 'USD',
      employmentType: 'Full-time',
      availability: 'Immediate',
      preferredLocation: '',
      workAuthorization: 'Citizen',
      remoteWorkPreference: 'Flexible',
      travelWillingness: 'None',
      summary: '',
      tags: ''
    });
    setUploadedFile(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
      />

      <div className="flex min-h-full items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className={`w-full max-w-4xl max-h-[90vh] overflow-y-auto backdrop-blur-xl rounded-2xl border shadow-2xl ${
            theme === 'dark' 
              ? 'bg-white/10 border-white/20' 
              : 'bg-white border-gray-200'
          }`}
        >
          <div className={`flex items-center justify-between p-6 border-b ${
            theme === 'dark' ? 'border-white/20' : 'border-gray-200'
          }`}>
            <h2 className={`text-2xl font-bold ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Add New Candidate
            </h2>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className={`p-2 rounded-lg transition-colors ${
                theme === 'dark' 
                  ? 'bg-white/10 hover:bg-white/20' 
                  : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              <XMarkIcon className={`w-5 h-5 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`} />
            </motion.button>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            {/* Basic Information Section */}
            <div className={`mb-6 rounded-xl p-4 border ${
              theme === 'dark' ? 'border-white/20' : 'border-gray-200'
            }`}>
              <div 
                className="flex items-center justify-between cursor-pointer"
                onClick={() => toggleSection('basic')}
              >
                <h3 className={`text-lg font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Basic Information
                </h3>
                {expandedSections.basic ? (
                  <ChevronUpIcon className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDownIcon className="w-5 h-5 text-gray-500" />
                )}
              </div>

              {expandedSections.basic && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="Enter candidate's full name"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Role/Position *
                    </label>
                    <input
                      type="text"
                      name="role"
                      value={formData.role}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="Software Engineer"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Location *
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="City, State/Country"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Years of Experience *
                    </label>
                    <input
                      type="number"
                      name="experience"
                      value={formData.experience}
                      onChange={handleInputChange}
                      min="0"
                      max="50"
                      required
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="5"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Application Source
                    </label>
                    <select
                      name="source"
                      value={formData.source}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    >
                      <option value="LinkedIn">LinkedIn</option>
                      <option value="Indeed">Indeed</option>
                      <option value="Company Website">Company Website</option>
                      <option value="Referral">Referral</option>
                      <option value="Job Fair">Job Fair</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {formData.source === 'Referral' && (
                    <>
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Referral Name
                        </label>
                        <input
                          type="text"
                          name="referralName"
                          value={formData.referralName}
                          onChange={handleInputChange}
                          className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                            theme === 'dark' 
                              ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                              : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                          }`}
                          placeholder="Referrer's name"
                        />
                      </div>
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Referral Email
                        </label>
                        <input
                          type="email"
                          name="referralEmail"
                          value={formData.referralEmail}
                          onChange={handleInputChange}
                          className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                            theme === 'dark' 
                              ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                              : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                          }`}
                          placeholder="referrer@email.com"
                        />
                      </div>
                    </>
                  )}

                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Professional Summary
                    </label>
                    <textarea
                      name="summary"
                      value={formData.summary}
                      onChange={handleInputChange}
                      rows={3}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border resize-none ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="Brief professional summary..."
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Contact Information Section */}
            <div className={`mb-6 rounded-xl p-4 border ${
              theme === 'dark' ? 'border-white/20' : 'border-gray-200'
            }`}>
              <div 
                className="flex items-center justify-between cursor-pointer"
                onClick={() => toggleSection('contact')}
              >
                <h3 className={`text-lg font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Contact Information
                </h3>
                {expandedSections.contact ? (
                  <ChevronUpIcon className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDownIcon className="w-5 h-5 text-gray-500" />
                )}
              </div>

              {expandedSections.contact && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="candidate@email.com"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Alternate Phone
                    </label>
                    <input
                      type="tel"
                      name="alternatePhone"
                      value={formData.alternatePhone}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="+1 (555) 987-6543"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      LinkedIn
                    </label>
                    <input
                      type="url"
                      name="linkedIn"
                      value={formData.linkedIn}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="https://linkedin.com/in/username"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      GitHub
                    </label>
                    <input
                      type="url"
                      name="github"
                      value={formData.github}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="https://github.com/username"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Portfolio
                    </label>
                    <input
                      type="url"
                      name="portfolio"
                      value={formData.portfolio}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="https://portfolio.com"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <h4 className={`text-md font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Address
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        name="address.street"
                        value={formData.address.street}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                          theme === 'dark' 
                            ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                            : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                        }`}
                        placeholder="Street Address"
                      />
                      <input
                        type="text"
                        name="address.city"
                        value={formData.address.city}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                          theme === 'dark' 
                            ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                            : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                        }`}
                        placeholder="City"
                      />
                      <input
                        type="text"
                        name="address.state"
                        value={formData.address.state}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                          theme === 'dark' 
                            ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                            : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                        }`}
                        placeholder="State/Province"
                      />
                      <input
                        type="text"
                        name="address.country"
                        value={formData.address.country}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                          theme === 'dark' 
                            ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                            : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                        }`}
                        placeholder="Country"
                      />
                      <input
                        type="text"
                        name="address.zipCode"
                        value={formData.address.zipCode}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                          theme === 'dark' 
                            ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                            : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                        }`}
                        placeholder="ZIP/Postal Code"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Work Experience Section */}
            <div className={`mb-6 rounded-xl p-4 border ${
              theme === 'dark' ? 'border-white/20' : 'border-gray-200'
            }`}>
              <div 
                className="flex items-center justify-between cursor-pointer"
                onClick={() => toggleSection('work')}
              >
                <h3 className={`text-lg font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Work Experience
                </h3>
                {expandedSections.work ? (
                  <ChevronUpIcon className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDownIcon className="w-5 h-5 text-gray-500" />
                )}
              </div>

              {expandedSections.work && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Current Company
                    </label>
                    <input
                      type="text"
                      name="currentCompany"
                      value={formData.currentCompany}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="Current company name"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Current Position
                    </label>
                    <input
                      type="text"
                      name="currentPosition"
                      value={formData.currentPosition}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="Current job title"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Previous Companies (comma separated)
                    </label>
                    <input
                      type="text"
                      name="previousCompanies"
                      value={formData.previousCompanies}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="Company A, Company B, Company C"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Total Experience (Years)
                    </label>
                    <input
                      type="number"
                      name="totalExperience.years"
                      value={formData.totalExperience.years}
                      onChange={handleInputChange}
                      min="0"
                      max="50"
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="Years"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Total Experience (Months)
                    </label>
                    <input
                      type="number"
                      name="totalExperience.months"
                      value={formData.totalExperience.months}
                      onChange={handleInputChange}
                      min="0"
                      max="11"
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="Months"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Notice Period
                    </label>
                    <select
                      name="noticePeriod"
                      value={formData.noticePeriod}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    >
                      <option value="Immediate">Immediate</option>
                      <option value="15 days">15 days</option>
                      <option value="30 days">30 days</option>
                      <option value="60 days">60 days</option>
                      <option value="90 days">90 days</option>
                      <option value="More than 90 days">More than 90 days</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Education Section */}
            <div className={`mb-6 rounded-xl p-4 border ${
              theme === 'dark' ? 'border-white/20' : 'border-gray-200'
            }`}>
              <div 
                className="flex items-center justify-between cursor-pointer"
                onClick={() => toggleSection('education')}
              >
                <h3 className={`text-lg font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Education
                </h3>
                {expandedSections.education ? (
                  <ChevronUpIcon className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDownIcon className="w-5 h-5 text-gray-500" />
                )}
              </div>

              {expandedSections.education && (
                <div className="mt-4 space-y-4">
                  {formData.education.map((edu, index) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-lg">
                      <div className="md:col-span-2 flex justify-between items-center">
                        <h4 className={`font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          Education #{index + 1}
                        </h4>
                        {index > 0 && (
                          <button
                            type="button"
                            onClick={() => removeEducationField(index)}
                            className={`px-3 py-1 rounded-lg text-sm ${
                              theme === 'dark' 
                                ? 'bg-red-500/20 text-red-300 hover:bg-red-500/30' 
                                : 'bg-red-100 text-red-700 hover:bg-red-200'
                            }`}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Degree *
                        </label>
                        <input
                          type="text"
                          name={`education.${index}.degree`}
                          value={edu.degree}
                          onChange={handleInputChange}
                          required
                          className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                            theme === 'dark' 
                              ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                              : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                          }`}
                          placeholder="Bachelor of Science"
                        />
                      </div>

                      <div>
                        <label className={`block text-sm font-medium mb-2 ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Institution *
                        </label>
                        <input
                          type="text"
                          name={`education.${index}.institution`}
                          value={edu.institution}
                          onChange={handleInputChange}
                          required
                          className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                            theme === 'dark' 
                              ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                              : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                          }`}
                          placeholder="University name"
                        />
                      </div>

                      <div>
                        <label className={`block text-sm font-medium mb-2 ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Location
                        </label>
                        <input
                          type="text"
                          name={`education.${index}.location`}
                          value={edu.location}
                          onChange={handleInputChange}
                          className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                            theme === 'dark' 
                              ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                              : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                          }`}
                          placeholder="City, Country"
                        />
                      </div>

                      <div>
                        <label className={`block text-sm font-medium mb-2 ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Passing Year
                        </label>
                        <input
                          type="text"
                          name={`education.${index}.passingYear`}
                          value={edu.passingYear}
                          onChange={handleInputChange}
                          className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                            theme === 'dark' 
                              ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                              : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                          }`}
                          placeholder="2020"
                        />
                      </div>

                      <div>
                        <label className={`block text-sm font-medium mb-2 ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Grade/GPA
                        </label>
                        <input
                          type="text"
                          name={`education.${index}.grade`}
                          value={edu.grade}
                          onChange={handleInputChange}
                          className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                            theme === 'dark' 
                              ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                              : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                          }`}
                          placeholder="3.8/4.0 or First Class"
                        />
                      </div>

                      <div>
                        <label className={`block text-sm font-medium mb-2 ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Field of Study
                        </label>
                        <input
                          type="text"
                          name={`education.${index}.fieldOfStudy`}
                          value={edu.fieldOfStudy}
                          onChange={handleInputChange}
                          className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                            theme === 'dark' 
                              ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                              : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                          }`}
                          placeholder="Computer Science"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className={`block text-sm font-medium mb-2 ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Description
                        </label>
                        <textarea
                          name={`education.${index}.description`}
                          value={edu.description}
                          onChange={handleInputChange}
                          rows={2}
                          className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border resize-none ${
                            theme === 'dark' 
                              ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                              : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                          }`}
                          placeholder="Additional details about your education"
                        />
                      </div>
                    </div>
                  ))}
                  
                  <button
                    type="button"
                    onClick={addEducationField}
                    className={`px-4 py-2 rounded-lg ${
                      theme === 'dark' 
                        ? 'bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30' 
                        : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                    }`}
                  >
                    + Add Another Education
                  </button>
                </div>
              )}
            </div>

            {/* Skills Section */}
            <div className={`mb-6 rounded-xl p-4 border ${
              theme === 'dark' ? 'border-white/20' : 'border-gray-200'
            }`}>
              <div 
                className="flex items-center justify-between cursor-pointer"
                onClick={() => toggleSection('skills')}
              >
                <h3 className={`text-lg font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Skills & Qualifications
                </h3>
                {expandedSections.skills ? (
                  <ChevronUpIcon className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDownIcon className="w-5 h-5 text-gray-500" />
                )}
              </div>

              {expandedSections.skills && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Key Skills (comma separated) *
                    </label>
                    <input
                      type="text"
                      name="keySkills"
                      value={formData.keySkills}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="React, JavaScript, Node.js, Python"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Technical Skills (comma separated)
                    </label>
                    <input
                      type="text"
                      name="technicalSkills"
                      value={formData.technicalSkills}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="AWS, Docker, Kubernetes, MongoDB"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Soft Skills (comma separated)
                    </label>
                    <input
                      type="text"
                      name="softSkills"
                      value={formData.softSkills}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="Communication, Leadership, Problem Solving"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Tools & Technologies (comma separated)
                    </label>
                    <input
                      type="text"
                      name="tools"
                      value={formData.tools}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="VS Code, Git, Jira, Figma"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Tags (comma separated)
                    </label>
                    <input
                      type="text"
                      name="tags"
                      value={formData.tags}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="Frontend, Senior, Remote, React Specialist"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Application Details Section */}
            <div className={`mb-6 rounded-xl p-4 border ${
              theme === 'dark' ? 'border-white/20' : 'border-gray-200'
            }`}>
              <div 
                className="flex items-center justify-between cursor-pointer"
                onClick={() => toggleSection('application')}
              >
                <h3 className={`text-lg font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Application Details
                </h3>
                {expandedSections.application ? (
                  <ChevronUpIcon className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDownIcon className="w-5 h-5 text-gray-500" />
                )}
              </div>

              {expandedSections.application && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Status
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    >
                      <option value="Applied">New Application</option>
                      <option value="Pending">Pending</option>
                      <option value="Shortlisted">Shortlisted</option>
                      <option value="Interview Scheduled">Interview Scheduled</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Hired">Hired</option>
                      <option value="On Hold">On Hold</option>
                      <option value="Withdrawn">Withdrawn</option>
                    </select>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Priority
                    </label>
                    <select
                      name="priority"
                      value={formData.priority}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Screening Score (0-100)
                    </label>
                    <input
                      type="number"
                      name="screeningScore"
                      value={formData.screeningScore}
                      onChange={handleInputChange}
                      min="0"
                      max="100"
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="85"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Assigned Recruiter
                    </label>
                    <input
                      type="text"
                      name="assignedRecruiter"
                      value={formData.assignedRecruiter}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="Recruiter name"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Recruiter Notes
                    </label>
                    <textarea
                      name="recruiterNotes"
                      value={formData.recruiterNotes}
                      onChange={handleInputChange}
                      rows={3}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border resize-none ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="Internal notes about the candidate"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Cover Letter
                    </label>
                    <textarea
                      name="coverLetter"
                      value={formData.coverLetter}
                      onChange={handleInputChange}
                      rows={4}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border resize-none ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="Candidate's cover letter content"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Preferences Section */}
            <div className={`mb-6 rounded-xl p-4 border ${
              theme === 'dark' ? 'border-white/20' : 'border-gray-200'
            }`}>
              <div 
                className="flex items-center justify-between cursor-pointer"
                onClick={() => toggleSection('preferences')}
              >
                <h3 className={`text-lg font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Salary & Preferences
                </h3>
                {expandedSections.preferences ? (
                  <ChevronUpIcon className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDownIcon className="w-5 h-5 text-gray-500" />
                )}
              </div>

              {expandedSections.preferences && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Current Salary
                    </label>
                    <input
                      type="text"
                      name="currentSalary"
                      value={formData.currentSalary}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="80000"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Expected Salary
                    </label>
                    <input
                      type="text"
                      name="expectedSalary"
                      value={formData.expectedSalary}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="100000"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Salary Currency
                    </label>
                    <select
                      name="salaryCurrency"
                      value={formData.salaryCurrency}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="INR">INR (₹)</option>
                      <option value="CAD">CAD (C$)</option>
                      <option value="AUD">AUD (A$)</option>
                    </select>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Employment Type
                    </label>
                    <select
                      name="employmentType"
                      value={formData.employmentType}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Internship">Internship</option>
                      <option value="Remote">Remote</option>
                      <option value="Freelance">Freelance</option>
                    </select>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Availability
                    </label>
                    <select
                      name="availability"
                      value={formData.availability}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    >
                      <option value="Immediate">Immediate</option>
                      <option value="1 week">1 week</option>
                      <option value="2 weeks">2 weeks</option>
                      <option value="1 month">1 month</option>
                      <option value="2 months">2 months</option>
                      <option value="More than 2 months">More than 2 months</option>
                    </select>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Work Authorization
                    </label>
                    <select
                      name="workAuthorization"
                      value={formData.workAuthorization}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    >
                      <option value="Citizen">Citizen</option>
                      <option value="Permanent Resident">Permanent Resident</option>
                      <option value="Work Visa">Work Visa</option>
                      <option value="Requires Sponsorship">Requires Sponsorship</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Remote Work Preference
                    </label>
                    <select
                      name="remoteWorkPreference"
                      value={formData.remoteWorkPreference}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    >
                      <option value="Remote Only">Remote Only</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="On-site Only">On-site Only</option>
                      <option value="Flexible">Flexible</option>
                    </select>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Travel Willingness
                    </label>
                    <select
                      name="travelWillingness"
                      value={formData.travelWillingness}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    >
                      <option value="None">None</option>
                      <option value="Up to 25%">Up to 25%</option>
                      <option value="Up to 50%">Up to 50%</option>
                      <option value="Up to 75%">Up to 75%</option>
                      <option value="100%">100%</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Preferred Locations (comma separated)
                    </label>
                    <input
                      type="text"
                      name="preferredLocation"
                      value={formData.preferredLocation}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                        theme === 'dark' 
                          ? 'bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20' 
                          : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                      placeholder="New York, Remote, London, Toronto"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Resume Upload Section */}
            <div className={`mb-6 rounded-xl p-4 border ${
              theme === 'dark' ? 'border-white/20' : 'border-gray-200'
            }`}>
              <h3 className={`text-lg font-semibold mb-4 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Resume Upload
              </h3>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Profile Image
                </label>
                <input
                  type="file"
                  accept="image/jpeg, image/png"
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    profileImage: e.target.files[0]
                  }))}
                  className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 border ${
                    theme === 'dark' 
                      ? 'bg-white/5 border-white/20 text-white focus:border-indigo-500 focus:ring-indigo-500/20' 
                      : 'bg-gray-50 border-gray-300 text-gray-900 focus:border-indigo-500 focus:ring-indigo-500/20'
                  }`}
                />
              </div>

              <div className="mt-4">
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Resume Upload *
                </label>
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                    isDragActive
                      ? theme === 'dark'
                        ? 'border-indigo-500 bg-indigo-500/10'
                        : 'border-indigo-400 bg-indigo-50'
                      : uploadedFile
                      ? theme === 'dark'
                        ? 'border-green-500 bg-green-500/10'
                        : 'border-green-400 bg-green-50'
                      : theme === 'dark'
                        ? 'border-white/30 bg-white/5 hover:bg-white/10'
                        : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <input {...getInputProps()} />
                  <div className="flex flex-col items-center space-y-4">
                    {uploadedFile ? (
                      <>
                        <CheckCircleIcon className={`w-12 h-12 ${
                          theme === 'dark' ? 'text-green-400' : 'text-green-600'
                        }`} />
                        <div>
                          <p className={`font-medium ${
                            theme === 'dark' ? 'text-green-300' : 'text-green-700'
                          }`}>
                            {uploadedFile.name}
                          </p>
                          <p className={`text-sm ${
                            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                          }`}>
                            {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <CloudArrowUpIcon className={`w-12 h-12 ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                        }`} />
                        <div>
                          <p className={`font-medium ${
                            theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}>
                            {isDragActive ? 'Drop the file here' : 'Drag & drop resume here'}
                          </p>
                          <p className={`text-sm ${
                            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                          }`}>
                            or click to browse
                          </p>
                          <p className={`text-xs mt-2 ${
                            theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                          }`}>
                            Supports PDF, DOC, DOCX (Max 10MB)
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {uploadedFile && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-xl p-4 border mt-4 ${
                    theme === 'dark' 
                      ? 'bg-white/5 border-white/10' 
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <DocumentTextIcon className={`w-8 h-8 ${
                        theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'
                      }`} />
                      <div>
                        <p className={`font-medium ${
                          theme === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}>
                          {uploadedFile.name}
                        </p>
                        <p className={`text-sm ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          Ready to upload
                        </p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      type="button"
                      onClick={() => setUploadedFile(null)}
                      className={`p-1 rounded-lg transition-colors ${
                        theme === 'dark' 
                          ? 'bg-red-500/20 text-red-300 hover:bg-red-500/30' 
                          : 'bg-red-100 text-red-700 hover:bg-red-200'
                      }`}
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </div>

            <div className={`flex justify-end space-x-3 mt-8 pt-6 border-t ${
              theme === 'dark' ? 'border-white/20' : 'border-gray-200'
            }`}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={onClose}
                className={`px-6 py-3 rounded-xl transition-colors border ${
                  theme === 'dark' 
                    ? 'bg-white/10 text-gray-300 border-white/20 hover:bg-white/20' 
                    : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                }`}
              >
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                disabled={isSubmitting || !uploadedFile}
                className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl hover:from-indigo-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Adding Candidate...</span>
                  </div>
                ) : (
                  'Add Candidate'
                )}
              </motion.button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default ResumeUpload;