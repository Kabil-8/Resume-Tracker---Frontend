import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import {
  XMarkIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  PencilSquareIcon,
  DocumentTextIcon,
  CloudArrowUpIcon,
  TrashIcon,
  ArrowTopRightOnSquareIcon,
} from '@heroicons/react/24/outline';
import { updateCandidateThunk } from '../../store/slices/candidateSlice';
import toast from 'react-hot-toast';

/**
 * EditCandidateModal
 * Props:
 *   isOpen      – boolean
 *   onClose     – () => void
 *   candidate   – full candidate object from Redux / DB
 */
const EditCandidateModal = ({ isOpen, onClose, candidate }) => {
  const dispatch = useDispatch();
  const { theme } = useSelector((state) => state.ui);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);     // new File object chosen by user
  const [resumeDragOver, setResumeDragOver] = useState(false);
  const fileInputRef = useRef(null);
  const [expandedSections, setExpandedSections] = useState({
    basic: true, contact: false, work: false, education: false,
    skills: false, application: false, preferences: false,
  });

  // ── helpers ──────────────────────────────────────────────────────────
  const arrToCSV = (arr) => (Array.isArray(arr) ? arr.join(', ') : arr || '');

  const buildInitial = (c) => ({
    name: c?.name || '',
    role: c?.role || '',
    location: c?.location || '',
    experience: c?.experience ?? 0,
    status: c?.status || 'Pending',
    coverLetter: c?.coverLetter || '',
    source: c?.source || 'Other',
    referralName: c?.referralName || '',
    referralEmail: c?.referralEmail || '',
    summary: c?.summary || '',
    // Contact
    email: c?.email || '',
    phone: c?.phone || '',
    alternatePhone: c?.alternatePhone || '',
    linkedIn: c?.linkedIn || '',
    github: c?.github || '',
    portfolio: c?.portfolio || '',
    address: {
      street: c?.address?.street || '',
      city: c?.address?.city || '',
      state: c?.address?.state || '',
      country: c?.address?.country || '',
      zipCode: c?.address?.zipCode || '',
    },
    // Work
    currentCompany: c?.currentCompany || '',
    currentPosition: c?.currentPosition || '',
    previousCompanies: arrToCSV(c?.previousCompanies),
    totalExperience: { years: c?.totalExperience?.years ?? 0, months: c?.totalExperience?.months ?? 0 },
    noticePeriod: c?.noticePeriod || '30 days',
    // Education (editable as CSV-like form, simplified)
    education: c?.education?.length
      ? c.education
      : [{ degree: '', institution: '', location: '', passingYear: '', grade: '', fieldOfStudy: '', description: '' }],
    // Skills
    keySkills: arrToCSV(c?.keySkills),
    technicalSkills: Array.isArray(c?.technicalSkills) ? c.technicalSkills.map((s) => s.name || s).join(', ') : '',
    softSkills: arrToCSV(c?.softSkills),
    tools: arrToCSV(c?.tools),
    // Application
    screeningScore: c?.screeningScore || '',
    assignedRecruiter: c?.assignedRecruiter || '',
    recruiterNotes: c?.recruiterNotes || '',
    rejectionReason: c?.rejectionReason || '',
    priority: c?.priority || 'Medium',
    // Preferences
    expectedSalary: c?.expectedSalary || '',
    currentSalary: c?.currentSalary || '',
    salaryCurrency: c?.salaryCurrency || 'USD',
    employmentType: c?.employmentType || 'Full-time',
    availability: c?.availability || 'Immediate',
    preferredLocation: arrToCSV(c?.preferredLocation),
    workAuthorization: c?.workAuthorization || 'Citizen',
    remoteWorkPreference: c?.remoteWorkPreference || 'Flexible',
    travelWillingness: c?.travelWillingness || 'None',
    tags: arrToCSV(c?.tags),
  });

  const [formData, setFormData] = useState(() => buildInitial(candidate));

  // Re-init when candidate changes
  useEffect(() => {
    if (candidate) {
      setFormData(buildInitial(candidate));
      setResumeFile(null); // clear any pending new file
    }
  }, [candidate?._id]);

  if (!isOpen || !candidate) return null;

  // ── Input handler ─────────────────────────────────────────────────────
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name.startsWith('education.')) {
      const [, idx, field] = name.split('.');
      setFormData((prev) => {
        const edu = [...prev.education];
        edu[parseInt(idx)] = { ...edu[parseInt(idx)], [field]: value };
        return { ...prev, education: edu };
      });
    } else if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData((prev) => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: type === 'checkbox' ? checked : value },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]:
          type === 'checkbox' ? checked :
          (name === 'experience' || name === 'screeningScore') ? (parseInt(value) || 0) : value,
      }));
    }
  };

  const addEducation = () =>
    setFormData((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { degree: '', institution: '', location: '', passingYear: '', grade: '', fieldOfStudy: '', description: '' },
      ],
    }));

  const removeEducation = (i) =>
    setFormData((prev) => ({
      ...prev,
      education: prev.education.filter((_, idx) => idx !== i),
    }));

  const toggleSection = (s) =>
    setExpandedSections((prev) => ({ ...prev, [s]: !prev[s] }));

  // ── Resume file helpers ───────────────────────────────────────────────
  const handleResumeFile = (file) => {
    if (!file) return;
    const allowed = ['application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(file.type)) {
      toast.error('Only PDF or Word documents are accepted.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File must be smaller than 5 MB.');
      return;
    }
    setResumeFile(file);
  };

  const handleResumeDrop = (e) => {
    e.preventDefault();
    setResumeDragOver(false);
    handleResumeFile(e.dataTransfer.files?.[0]);
  };

  const clearResumeFile = () => {
    setResumeFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // display name of the current resume (strip path)
  const currentResumeName = candidate?.resume
    ? decodeURIComponent(candidate.resume.split('/').pop())
    : null;

  // ── Submit ────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const csv = (s) => s ? s.split(',').map((x) => x.trim()).filter(Boolean) : [];
      const parseSalary = (v) => (!v ? undefined : parseFloat(String(v).replace(/[^0-9.]/g, '')) || undefined);

      // ── Upload new resume first if one was chosen ──
      let resumeUrl = candidate.resume; // keep existing by default
      if (resumeFile) {
        setIsUploading(true);
        const fd = new FormData();
        fd.append('candidateId', candidate._id || candidate.id);
        fd.append('file', resumeFile);
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          body: fd,
        });
        setIsUploading(false);
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || err.error || 'Resume upload failed');
        }
        const json = await res.json();
        resumeUrl = json.fileUrl ? json.fileUrl.replace('http://localhost:5000', '') : resumeUrl;
      }

      const validEducation = formData.education.filter(
        (edu) => edu.degree?.trim() && edu.institution?.trim()
      );

      const payload = {
        name: formData.name,
        role: formData.role,
        location: formData.location,
        experience: formData.experience,
        status: formData.status,
        coverLetter: formData.coverLetter,
        source: formData.source,
        referralName: formData.referralName,
        referralEmail: formData.referralEmail,
        summary: formData.summary,
        email: formData.email,
        phone: formData.phone.replace(/[^\d+]/g, ''),
        alternatePhone: formData.alternatePhone.replace(/[^\d+]/g, ''),
        linkedIn: formData.linkedIn,
        github: formData.github,
        portfolio: formData.portfolio,
        address: formData.address,
        currentCompany: formData.currentCompany,
        currentPosition: formData.currentPosition,
        previousCompanies: csv(formData.previousCompanies),
        totalExperience: formData.totalExperience,
        noticePeriod: formData.noticePeriod,
        education: validEducation,
        keySkills: csv(formData.keySkills),
        technicalSkills: csv(formData.technicalSkills).map((name) => ({ name, proficiency: 'Intermediate', yearsOfExperience: 0 })),
        softSkills: csv(formData.softSkills),
        tools: csv(formData.tools),
        screeningScore: formData.screeningScore ? parseInt(formData.screeningScore) : undefined,
        assignedRecruiter: formData.assignedRecruiter,
        recruiterNotes: formData.recruiterNotes,
        rejectionReason: formData.rejectionReason,
        priority: formData.priority,
        expectedSalary: parseSalary(formData.expectedSalary),
        currentSalary: parseSalary(formData.currentSalary),
        salaryCurrency: formData.salaryCurrency,
        employmentType: formData.employmentType,
        availability: formData.availability,
        preferredLocation: csv(formData.preferredLocation),
        workAuthorization: formData.workAuthorization,
        remoteWorkPreference: formData.remoteWorkPreference,
        travelWillingness: formData.travelWillingness,
        tags: csv(formData.tags),
        resume: resumeUrl,   // include updated or existing URL
      };

      await dispatch(updateCandidateThunk({ id: candidate._id, data: payload })).unwrap();
      toast.success('Candidate updated successfully!');
      onClose();
    } catch (err) {
      console.error('Edit error:', err);
      setIsUploading(false);
      toast.error(err?.message || 'Failed to update candidate. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Styles ────────────────────────────────────────────────────────────
  const inputCls = `w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-colors ${
    theme === 'dark'
      ? 'bg-white/5 border-white/20 text-white placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20'
      : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20'
  }`;
  const labelCls = `block text-xs font-semibold uppercase tracking-wide mb-1.5 ${
    theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
  }`;
  const sectionCls = `mb-5 rounded-xl border overflow-hidden ${
    theme === 'dark' ? 'border-white/10' : 'border-gray-200'
  }`;
  const sectionHeaderCls = `flex items-center justify-between px-4 py-3 cursor-pointer ${
    theme === 'dark' ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-50 hover:bg-gray-100'
  } transition-colors`;

  const Section = ({ id, title, children }) => (
    <div className={sectionCls}>
      <div className={sectionHeaderCls} onClick={() => toggleSection(id)}>
        <h3 className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{title}</h3>
        {expandedSections[id]
          ? <ChevronUpIcon className="w-4 h-4 text-gray-400" />
          : <ChevronDownIcon className="w-4 h-4 text-gray-400" />}
      </div>
      <AnimatePresence initial={false}>
        {expandedSections[id] && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 z-0"
      />
      <div className="relative z-10 flex min-h-full items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.93, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className={`w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl border shadow-2xl ${
            theme === 'dark' ? 'bg-gray-900 border-white/15' : 'bg-white border-gray-200'
          }`}
        >
          {/* Header */}
          <div className={`flex items-center justify-between px-6 py-4 border-b flex-shrink-0 ${
            theme === 'dark' ? 'border-white/10' : 'border-gray-200'
          }`}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                <PencilSquareIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Edit Candidate
                </h2>
                <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  {candidate.name} · {candidate.candidateId}
                </p>
              </div>
            </div>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={onClose}
              className={`p-2 rounded-lg transition-colors ${
                theme === 'dark' ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
              }`}>
              <XMarkIcon className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Scrollable form */}
          <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-6">

            {/* ── Basic Info ── */}
            <Section id="basic" title="Basic Information">
              <div className="md:col-span-2">
                <label className={labelCls}>Full Name *</label>
                <input name="name" value={formData.name} onChange={handleChange} required className={inputCls} placeholder="Full name" />
              </div>
              <div>
                <label className={labelCls}>Role / Position *</label>
                <input name="role" value={formData.role} onChange={handleChange} required className={inputCls} placeholder="e.g. Software Engineer" />
              </div>
              <div>
                <label className={labelCls}>Location *</label>
                <input name="location" value={formData.location} onChange={handleChange} required className={inputCls} placeholder="City, Country" />
              </div>
              <div>
                <label className={labelCls}>Years of Experience *</label>
                <input type="number" name="experience" value={formData.experience} onChange={handleChange} min="0" max="50" required className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Status</label>
                <select name="status" value={formData.status} onChange={handleChange} className={inputCls}>
                  {['Applied','Pending','Shortlisted','Interview Scheduled','Rejected','Hired','On Hold','Withdrawn'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Source</label>
                <select name="source" value={formData.source} onChange={handleChange} className={inputCls}>
                  {['LinkedIn','Indeed','Company Website','Referral','Job Fair','Other'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Priority</label>
                <select name="priority" value={formData.priority} onChange={handleChange} className={inputCls}>
                  {['Low','Medium','High','Critical'].map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Professional Summary</label>
                <textarea name="summary" value={formData.summary} onChange={handleChange} rows={3}
                  className={`${inputCls} resize-none`} placeholder="Brief professional summary…" />
              </div>
            </Section>

            {/* ── Contact ── */}
            <Section id="contact" title="Contact Information">
              <div>
                <label className={labelCls}>Email *</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} required className={inputCls} placeholder="email@example.com" />
              </div>
              <div>
                <label className={labelCls}>Phone *</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required className={inputCls} placeholder="+1 555 123 4567" />
              </div>
              <div>
                <label className={labelCls}>Alternate Phone</label>
                <input type="tel" name="alternatePhone" value={formData.alternatePhone} onChange={handleChange} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>LinkedIn</label>
                <input type="url" name="linkedIn" value={formData.linkedIn} onChange={handleChange} className={inputCls} placeholder="https://linkedin.com/in/username" />
              </div>
              <div>
                <label className={labelCls}>GitHub</label>
                <input type="url" name="github" value={formData.github} onChange={handleChange} className={inputCls} placeholder="https://github.com/username" />
              </div>
              <div>
                <label className={labelCls}>Portfolio</label>
                <input type="url" name="portfolio" value={formData.portfolio} onChange={handleChange} className={inputCls} placeholder="https://portfolio.com" />
              </div>
              {/* Address */}
              <div className="md:col-span-2">
                <label className={labelCls}>Street</label>
                <input name="address.street" value={formData.address.street} onChange={handleChange} className={inputCls} placeholder="Street address" />
              </div>
              <div>
                <label className={labelCls}>City</label>
                <input name="address.city" value={formData.address.city} onChange={handleChange} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>State</label>
                <input name="address.state" value={formData.address.state} onChange={handleChange} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Country</label>
                <input name="address.country" value={formData.address.country} onChange={handleChange} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Zip Code</label>
                <input name="address.zipCode" value={formData.address.zipCode} onChange={handleChange} className={inputCls} />
              </div>
            </Section>

            {/* ── Work Experience ── */}
            <Section id="work" title="Work Experience">
              <div>
                <label className={labelCls}>Current Company</label>
                <input name="currentCompany" value={formData.currentCompany} onChange={handleChange} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Current Position</label>
                <input name="currentPosition" value={formData.currentPosition} onChange={handleChange} className={inputCls} />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Previous Companies (comma-separated)</label>
                <input name="previousCompanies" value={formData.previousCompanies} onChange={handleChange} className={inputCls} placeholder="Acme, BetaCorp, Gamma Inc" />
              </div>
              <div>
                <label className={labelCls}>Notice Period</label>
                <select name="noticePeriod" value={formData.noticePeriod} onChange={handleChange} className={inputCls}>
                  {['Immediate','15 days','30 days','60 days','90 days','More than 90 days'].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className={labelCls}>Exp. Years</label>
                  <input type="number" name="totalExperience.years" value={formData.totalExperience.years} onChange={handleChange} min="0" className={inputCls} />
                </div>
                <div className="flex-1">
                  <label className={labelCls}>Exp. Months</label>
                  <input type="number" name="totalExperience.months" value={formData.totalExperience.months} onChange={handleChange} min="0" max="11" className={inputCls} />
                </div>
              </div>
            </Section>

            {/* ── Education ── */}
            <div className={sectionCls}>
              <div className={sectionHeaderCls} onClick={() => toggleSection('education')}>
                <h3 className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Education</h3>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={(e) => { e.stopPropagation(); addEducation(); }}
                    className="text-xs px-2 py-1 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">
                    + Add
                  </button>
                  {expandedSections.education
                    ? <ChevronUpIcon className="w-4 h-4 text-gray-400" />
                    : <ChevronDownIcon className="w-4 h-4 text-gray-400" />}
                </div>
              </div>
              <AnimatePresence initial={false}>
                {expandedSections.education && (
                  <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                    <div className="p-4 space-y-4">
                      {formData.education.map((edu, i) => (
                        <div key={i} className={`p-3 rounded-xl border ${theme === 'dark' ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50'}`}>
                          <div className="flex justify-between items-center mb-3">
                            <span className={`text-xs font-bold ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Education #{i + 1}</span>
                            {formData.education.length > 1 && (
                              <button type="button" onClick={() => removeEducation(i)}
                                className="text-xs text-red-500 hover:text-red-600">Remove</button>
                            )}
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            <div>
                              <label className={labelCls}>Degree *</label>
                              <input name={`education.${i}.degree`} value={edu.degree} onChange={handleChange} className={inputCls} placeholder="B.Tech, MBA…" />
                            </div>
                            <div>
                              <label className={labelCls}>Institution *</label>
                              <input name={`education.${i}.institution`} value={edu.institution} onChange={handleChange} className={inputCls} placeholder="University name" />
                            </div>
                            <div>
                              <label className={labelCls}>Field of Study</label>
                              <input name={`education.${i}.fieldOfStudy`} value={edu.fieldOfStudy} onChange={handleChange} className={inputCls} placeholder="Computer Science" />
                            </div>
                            <div>
                              <label className={labelCls}>Passing Year</label>
                              <input type="number" name={`education.${i}.passingYear`} value={edu.passingYear} onChange={handleChange} className={inputCls} placeholder="2023" min="1950" max="2030" />
                            </div>
                            <div>
                              <label className={labelCls}>Grade / GPA</label>
                              <input name={`education.${i}.grade`} value={edu.grade} onChange={handleChange} className={inputCls} placeholder="3.8 / A+" />
                            </div>
                            <div>
                              <label className={labelCls}>Location</label>
                              <input name={`education.${i}.location`} value={edu.location} onChange={handleChange} className={inputCls} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ── Skills ── */}
            <Section id="skills" title="Skills">
              <div className="md:col-span-2">
                <label className={labelCls}>Key Skills (comma-separated)</label>
                <input name="keySkills" value={formData.keySkills} onChange={handleChange} className={inputCls} placeholder="React, Node.js, Python" />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Technical Skills (comma-separated)</label>
                <input name="technicalSkills" value={formData.technicalSkills} onChange={handleChange} className={inputCls} placeholder="Docker, Kubernetes, AWS" />
              </div>
              <div>
                <label className={labelCls}>Soft Skills</label>
                <input name="softSkills" value={formData.softSkills} onChange={handleChange} className={inputCls} placeholder="Leadership, Communication" />
              </div>
              <div>
                <label className={labelCls}>Tools</label>
                <input name="tools" value={formData.tools} onChange={handleChange} className={inputCls} placeholder="Jira, Figma, VS Code" />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Tags</label>
                <input name="tags" value={formData.tags} onChange={handleChange} className={inputCls} placeholder="remote-ready, senior, full-stack" />
              </div>
            </Section>

            {/* ── Application Details ── */}
            <Section id="application" title="Application Details">
              <div>
                <label className={labelCls}>Screening Score (0-100)</label>
                <input type="number" name="screeningScore" value={formData.screeningScore} onChange={handleChange} min="0" max="100" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Assigned Recruiter</label>
                <input name="assignedRecruiter" value={formData.assignedRecruiter} onChange={handleChange} className={inputCls} />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Recruiter Notes</label>
                <textarea name="recruiterNotes" value={formData.recruiterNotes} onChange={handleChange} rows={2} className={`${inputCls} resize-none`} />
              </div>
              {formData.status === 'Rejected' && (
                <div className="md:col-span-2">
                  <label className={labelCls}>Rejection Reason</label>
                  <textarea name="rejectionReason" value={formData.rejectionReason} onChange={handleChange} rows={2} className={`${inputCls} resize-none`} />
                </div>
              )}
            </Section>

            {/* ── Preferences ── */}
            <Section id="preferences" title="Salary & Preferences">
              <div>
                <label className={labelCls}>Expected Salary</label>
                <input name="expectedSalary" value={formData.expectedSalary} onChange={handleChange} className={inputCls} placeholder="50000" />
              </div>
              <div>
                <label className={labelCls}>Current Salary</label>
                <input name="currentSalary" value={formData.currentSalary} onChange={handleChange} className={inputCls} placeholder="45000" />
              </div>
              <div>
                <label className={labelCls}>Currency</label>
                <select name="salaryCurrency" value={formData.salaryCurrency} onChange={handleChange} className={inputCls}>
                  {['USD','EUR','GBP','INR','AUD','CAD'].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Employment Type</label>
                <select name="employmentType" value={formData.employmentType} onChange={handleChange} className={inputCls}>
                  {['Full-time','Part-time','Internship','Remote','Contract','Freelance'].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Availability</label>
                <select name="availability" value={formData.availability} onChange={handleChange} className={inputCls}>
                  {['Immediate','1 week','2 weeks','1 month','2 months','More than 2 months'].map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Work Authorization</label>
                <select name="workAuthorization" value={formData.workAuthorization} onChange={handleChange} className={inputCls}>
                  {['Citizen','Permanent Resident','Work Visa','Requires Sponsorship','Other'].map((w) => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Remote Preference</label>
                <select name="remoteWorkPreference" value={formData.remoteWorkPreference} onChange={handleChange} className={inputCls}>
                  {['Remote Only','Hybrid','On-site Only','Flexible'].map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Travel Willingness</label>
                <select name="travelWillingness" value={formData.travelWillingness} onChange={handleChange} className={inputCls}>
                  {['None','Up to 25%','Up to 50%','Up to 75%','100%'].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Preferred Locations (comma-separated)</label>
                <input name="preferredLocation" value={formData.preferredLocation} onChange={handleChange} className={inputCls} placeholder="Bengaluru, Chennai, Remote" />
              </div>
            </Section>

            {/* ── Resume Upload ── */}
            <div className={`mb-5 rounded-xl border overflow-hidden ${
              theme === 'dark' ? 'border-white/10' : 'border-gray-200'
            }`}>
              <div className={`flex items-center justify-between px-4 py-3 ${
                theme === 'dark' ? 'bg-white/5' : 'bg-gray-50'
              }`}>
                <div className="flex items-center gap-2">
                  <DocumentTextIcon className="w-4 h-4 text-indigo-500" />
                  <h3 className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Resume</h3>
                </div>
                {currentResumeName && !resumeFile && (
                  <a
                    href={candidate.resume?.replace(/^http:\/\/localhost:5000/, '')}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-400"
                  >
                    <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
                    View current
                  </a>
                )}
              </div>

              <div className="p-4">
                {/* Current file info */}
                {currentResumeName && !resumeFile && (
                  <div className={`flex items-center gap-3 mb-3 px-3 py-2 rounded-lg ${
                    theme === 'dark' ? 'bg-white/5 border border-white/10' : 'bg-gray-100 border border-gray-200'
                  }`}>
                    <DocumentTextIcon className="w-5 h-5 text-red-400 flex-shrink-0" />
                    <span className={`text-xs truncate flex-1 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>{currentResumeName}</span>
                    <span className={`text-xs flex-shrink-0 ${
                      theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                    }`}>Current</span>
                  </div>
                )}

                {/* New file chosen */}
                {resumeFile && (
                  <div className={`flex items-center gap-3 mb-3 px-3 py-2 rounded-lg border ${
                    theme === 'dark'
                      ? 'bg-green-500/10 border-green-500/30'
                      : 'bg-green-50 border-green-200'
                  }`}>
                    <DocumentTextIcon className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className={`text-xs truncate flex-1 ${
                      theme === 'dark' ? 'text-green-300' : 'text-green-700'
                    }`}>{resumeFile.name}</span>
                    <span className={`text-xs flex-shrink-0 ${
                      theme === 'dark' ? 'text-green-400' : 'text-green-600'
                    }`}>{(resumeFile.size / 1024).toFixed(0)} KB · New</span>
                    <button
                      type="button"
                      onClick={clearResumeFile}
                      className="flex-shrink-0 text-red-400 hover:text-red-500"
                      title="Remove selected file"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Drop zone */}
                <div
                  onDragOver={(e) => { e.preventDefault(); setResumeDragOver(true); }}
                  onDragLeave={() => setResumeDragOver(false)}
                  onDrop={handleResumeDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative flex flex-col items-center justify-center gap-2 py-6 rounded-xl border-2 border-dashed cursor-pointer transition-all ${
                    resumeDragOver
                      ? 'border-indigo-500 bg-indigo-500/10'
                      : theme === 'dark'
                        ? 'border-white/20 hover:border-indigo-500/50 hover:bg-white/5'
                        : 'border-gray-300 hover:border-indigo-400 hover:bg-indigo-50/50'
                  }`}
                >
                  <CloudArrowUpIcon className={`w-8 h-8 ${
                    resumeDragOver ? 'text-indigo-500' : theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                  }`} />
                  <p className={`text-xs text-center ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    {resumeFile ? 'Drop another file or click to replace' : 'Drop a new resume here or click to browse'}
                  </p>
                  <p className={`text-xs ${
                    theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
                  }`}>PDF or Word · max 5 MB</p>

                  {isUploading && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/30">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-6 h-6 border-2 border-indigo-400 border-t-transparent rounded-full"
                      />
                    </div>
                  )}
                </div>

                {/* Hidden input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="hidden"
                  onChange={(e) => handleResumeFile(e.target.files?.[0])}
                />
              </div>
            </div>

            {/* ── Footer Buttons ── */}
            <div className={`flex gap-3 pt-2 border-t ${theme === 'dark' ? 'border-white/10' : 'border-gray-200'}`}>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors ${
                  theme === 'dark'
                    ? 'border-white/20 text-gray-300 hover:bg-white/10'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Cancel
              </motion.button>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={isSubmitting || isUploading}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 shadow-lg shadow-indigo-500/30"
              >
                {isSubmitting || isUploading ? (
                  <>
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                    {isUploading ? 'Uploading…' : 'Saving…'}
                  </>
                ) : (
                  <>
                    <CheckCircleIcon className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </motion.button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default EditCandidateModal;
