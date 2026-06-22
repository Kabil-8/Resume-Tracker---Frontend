import React, { useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import {
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  UsersIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  BuildingOfficeIcon,
  BriefcaseIcon,
  AcademicCapIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell, Tooltip, Legend, ComposedChart, Line
} from 'recharts';
import { fetchCandidates } from '../store/slices/candidateSlice';

const Analytics = () => {
  const dispatch = useDispatch();
  const { theme } = useSelector((state) => state.ui);
  const { candidates = [], isLoading } = useSelector((state) => state.candidates);

  // fetch from backend on mount
  useEffect(() => {
    dispatch(fetchCandidates());
  }, [dispatch]);

  // helpers
  const clamp = (n) => (isFinite(n) ? n : 0);
  const daysBetween = (a, b) => {
    try {
      const d1 = new Date(a);
      const d2 = new Date(b);
      const diff = (d2 - d1) / (1000 * 60 * 60 * 24);
      return isFinite(diff) ? Math.max(0, diff) : 0;
    } catch {
      return 0;
    }
  };
  const monthKey = (d) => {
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) return null;
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
  };
  const getLastNMonths = (n) => {
    const now = new Date();
    const arr = [];
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      arr.push({
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        label: d.toLocaleString('default', { month: 'short' })
      });
    }
    return arr;
  };

  const analytics = useMemo(() => {
    // base counts
    const total = candidates.length;

    // status mapping from your model to chart labels
    // Model statuses: "Pending", "Shortlisted", "Interview Scheduled", "Rejected", "Hired"
    const statusCounts = {
      Pending: 0,
      'Interview Scheduled': 0,
      Shortlisted: 0,
      Rejected: 0,
      Hired: 0,
    };

    // skills aggregation (from keySkills + otherSkills)
    const skillCounts = new Map();

    // location counts
    const locationCounts = new Map();

    // experience buckets
    const expBuckets = {
      '0-2 years': 0,
      '3-5 years': 0,
      '6-8 years': 0,
      '9+ years': 0,
    };

    // monthly metrics for last 6 months
    const months = getLastNMonths(6);
    const monthData = months.map(({ key, label }) => ({
      key, label, applications: 0, interviews: 0, rejected: 0, hired: 0
    }));
    const monthIndexByKey = Object.fromEntries(months.map((m, i) => [m.key, i]));

    // time-to-hire
    const hireDurations = [];

    // role groups (used as proxy for "Departments" and "Open Positions")
    const rolesWithActiveHiring = new Set(); // has any candidate not rejected/hired
    const distinctRoles = new Set();

    candidates.forEach((c) => {
      // status
      const st = (c.status || '').trim();
      if (statusCounts.hasOwnProperty(st)) statusCounts[st] += 1;

      // roles
      if (c.role) {
        distinctRoles.add(c.role);
        if (st === 'Pending' || st === 'Shortlisted' || st === 'Interview Scheduled') {
          rolesWithActiveHiring.add(c.role);
        }
      }

      // skills
      const keys = Array.isArray(c.keySkills) ? c.keySkills : [];
      const others = Array.isArray(c.otherSkills) ? c.otherSkills : [];
      [...keys, ...others].forEach((s) => {
        const k = String(s || '').trim();
        if (!k) return;
        skillCounts.set(k, (skillCounts.get(k) || 0) + 1);
      });

      // location
      const loc = String(c.location || '').trim();
      if (loc) locationCounts.set(loc, (locationCounts.get(loc) || 0) + 1);

      // experience
      const exp = Number(c.experience);
      if (isFinite(exp)) {
        if (exp <= 2) expBuckets['0-2 years'] += 1;
        else if (exp <= 5) expBuckets['3-5 years'] += 1;
        else if (exp <= 8) expBuckets['6-8 years'] += 1;
        else expBuckets['9+ years'] += 1;
      }

      // monthly: applications by appliedDate month
      const applied = c.appliedDate || c.createdAt || c.created_at;
      const aKey = monthKey(applied);
      if (aKey && aKey in monthIndexByKey) {
        monthData[monthIndexByKey[aKey]].applications += 1;
        // treat "Interview Scheduled" as interviews in the application month (no stage dates in model)
        if (st === 'Interview Scheduled') {
          monthData[monthIndexByKey[aKey]].interviews += 1;
        }
        if (st === 'Rejected') {
          monthData[monthIndexByKey[aKey]].rejected += 1;
        }
      }

      // monthly: hired by updatedAt month (proxy for hire date)
      if (st === 'Hired') {
        const upd = c.updatedAt || c.updated_at || Date.now();
        const hKey = monthKey(upd);
        if (hKey && hKey in monthIndexByKey) {
          monthData[monthIndexByKey[hKey]].hired += 1;
        }
        // time-to-hire
        if (applied && upd) {
          hireDurations.push(daysBetween(applied, upd));
        }
      }
    });

    // derived stats
    const hired = statusCounts['Hired'];
    const rejected = statusCounts['Rejected'];
    const successRate = total ? Math.round((hired / total) * 100) : 0;
    const rejectionRate = total ? Math.round((rejected / total) * 100) : 0;
    const avgTimeToHireDays = hireDurations.length
      ? Math.round(hireDurations.reduce((a, b) => a + b, 0) / hireDurations.length)
      : 0;

    // skills top 6 (give fixed vibrant palette for UI)
    const skillPalette = ['#61DAFB', '#F7DF1E', '#3776AB', '#339933', '#3178C6', '#ED8B00', '#8B5CF6', '#EF4444'];
    const skillsData = [...skillCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([skill, count], i) => ({ skill, count, color: skillPalette[i % skillPalette.length] }));

    // experience data (ordered)
    const experienceData = [
      { range: '0-2 years', count: expBuckets['0-2 years'], percentage: total ? Math.round((expBuckets['0-2 years'] / total) * 100) : 0 },
      { range: '3-5 years', count: expBuckets['3-5 years'], percentage: total ? Math.round((expBuckets['3-5 years'] / total) * 100) : 0 },
      { range: '6-8 years', count: expBuckets['6-8 years'], percentage: total ? Math.round((expBuckets['6-8 years'] / total) * 100) : 0 },
      { range: '9+ years', count: expBuckets['9+ years'], percentage: total ? Math.round((expBuckets['9+ years'] / total) * 100) : 0 },
    ];

    // locations top (keep all, sorted desc)
    const locationPalette = ['#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#6366F1', '#0EA5E9', '#F97316'];
    const locationData = [...locationCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([location, applicants], i) => ({ location, applicants, color: locationPalette[i % locationPalette.length] }));

    // candidate status pie (mapped to UI labels)
    const candidateStatusData = [
      { name: 'Applied', value: statusCounts['Pending'], color: '#6366F1' },
      { name: 'Interviewed', value: statusCounts['Interview Scheduled'], color: '#8B5CF6' },
      { name: 'Shortlisted', value: statusCounts['Shortlisted'], color: '#10B981' },
      { name: 'Rejected', value: statusCounts['Rejected'], color: '#EF4444' },
      { name: 'Hired', value: statusCounts['Hired'], color: '#F59E0B' },
    ].filter((x) => x.value > 0);

    // monthly graph data with UI labels
    const monthlyData = monthData.map((m) => ({
      month: m.label,
      applications: m.applications,
      shortlisted: 0, // not tracked per-month (no dated field); keeping series for UI consistency
      rejected: m.rejected,
      hired: m.hired,
      interviews: m.interviews,
    }));

    // stats tiles (keep UI structure; dynamic values; neutral change indicators)
    const stats = [
      {
        title: 'Total Applications',
        value: String(total),
        change: '—',
        changeType: 'positive',
        icon: UsersIcon,
        color: 'blue',
        description: 'Total candidates applied'
      },
      {
        title: 'Avg. Time to Hire',
        value: `${clamp(avgTimeToHireDays)} days`,
        change: '—',
        changeType: 'positive',
        icon: ClockIcon,
        color: 'green',
        description: 'From application to offer'
      },
      {
        title: 'Success Rate',
        value: `${clamp(successRate)}%`,
        change: '—',
        changeType: 'positive',
        icon: CheckCircleIcon,
        color: 'purple',
        description: 'Application to hire ratio'
      },
      {
        title: 'Rejection Rate',
        value: `${clamp(rejectionRate)}%`,
        change: '—',
        changeType: 'positive',
        icon: XCircleIcon,
        color: 'red',
        description: 'Applications rejected'
      },
      {
        title: 'Open Positions',
        value: String(rolesWithActiveHiring.size),
        change: '—',
        changeType: 'positive',
        icon: BriefcaseIcon,
        color: 'indigo',
        description: 'Current job openings'
      },
      {
        title: 'Departments',
        value: String(distinctRoles.size), // using distinct roles as proxy to keep UI intact
        change: '—',
        changeType: 'positive',
        icon: BuildingOfficeIcon,
        color: 'cyan',
        description: 'With active hiring'
      },
    ];

    return {
      stats,
      monthlyData,
      skillsData,
      experienceData,
      locationData,
      candidateStatusData,
    };
  }, [candidates]);

  const getStatColor = (color) => {
    const colors = {
      blue: theme === 'dark' ? 'from-blue-500/20 to-indigo-500/20 border-blue-500/30' : 'from-blue-50 to-indigo-50 border-blue-200',
      green: theme === 'dark' ? 'from-green-500/20 to-emerald-500/20 border-green-500/30' : 'from-green-50 to-emerald-50 border-green-200',
      purple: theme === 'dark' ? 'from-purple-500/20 to-violet-500/20 border-purple-500/30' : 'from-purple-50 to-violet-50 border-purple-200',
      red: theme === 'dark' ? 'from-red-500/20 to-rose-500/20 border-red-500/30' : 'from-red-50 to-rose-50 border-red-200',
      indigo: theme === 'dark' ? 'from-indigo-500/20 to-blue-500/20 border-indigo-500/30' : 'from-indigo-50 to-blue-50 border-indigo-200',
      cyan: theme === 'dark' ? 'from-cyan-500/20 to-sky-500/20 border-cyan-500/30' : 'from-cyan-50 to-sky-50 border-cyan-200',
    };
    return colors[color];
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className={`p-4 rounded-lg shadow-lg ${
          theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}>
          <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            {label}
          </p>
          {payload.map((entry, index) => (
            <p key={`item-${index}`} className={theme === 'dark' ? 'text-white' : 'text-gray-900'} style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // fallback empty structures to keep UI stable while loading/empty
  const monthlyData = analytics?.monthlyData || [];
  const skillsData = analytics?.skillsData || [];
  const experienceData = analytics?.experienceData || [
    { range: '0-2 years', count: 0, percentage: 0 },
    { range: '3-5 years', count: 0, percentage: 0 },
    { range: '6-8 years', count: 0, percentage: 0 },
    { range: '9+ years', count: 0, percentage: 0 },
  ];
  const locationData = analytics?.locationData || [];
  const candidateStatusData = analytics?.candidateStatusData || [];
  const stats = analytics?.stats || [];

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className={`text-3xl font-bold bg-gradient-to-r ${
            theme === 'dark' 
              ? 'from-blue-600 to-purple-600' 
              : 'from-blue-600 to-purple-600'
          } bg-clip-text text-transparent flex items-center`}>
            <ChartBarIcon className={`w-8 h-8 mr-3 ${
              theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'
            }`} />
            HR Analytics Dashboard
          </h1>
          <p className={`mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            {isLoading ? 'Loading recruitment analytics…' : 'Comprehensive recruitment analytics and insights for better hiring decisions'}
          </p>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02, y: -4 }}
            className={`bg-gradient-to-br ${getStatColor(stat.color)} backdrop-blur-xl rounded-xl border p-4 shadow-lg hover:shadow-xl transition-all duration-300`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className={`text-xs font-medium mb-1 ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  {stat.title}
                </p>
                <h3 className={`text-xl font-bold mb-1 ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {stat.value}
                </h3>
                <p className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                  {stat.description}
                </p>
                <div className="flex items-center mt-2">
                  {stat.changeType === 'positive' ? (
                    <ArrowTrendingUpIcon className="w-3 h-3 text-green-400 mr-1" />
                  ) : (
                    <ArrowTrendingDownIcon className="w-3 h-3 text-red-400 mr-1" />
                  )}
                  <span className={`text-xs ${
                    stat.changeType === 'positive' ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {stat.change}
                  </span>
                </div>
              </div>
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                className={`w-10 h-10 rounded-lg bg-gradient-to-r ${
                  stat.color === 'blue' ? 'from-blue-500 to-indigo-600' :
                  stat.color === 'green' ? 'from-green-500 to-emerald-600' :
                  stat.color === 'purple' ? 'from-purple-500 to-violet-600' :
                  stat.color === 'red' ? 'from-red-500 to-rose-600' :
                  stat.color === 'indigo' ? 'from-indigo-500 to-blue-600' :
                  'from-cyan-500 to-sky-600'
                } flex items-center justify-center shadow-md`}
              >
                <stat.icon className="w-5 h-5 text-white" />
              </motion.div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trends */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`backdrop-blur-xl rounded-2xl border p-6 shadow-xl ${
            theme === 'dark'
              ? 'bg-white/10 border-white/20'
              : 'bg-white/80 border-gray-200'
          }`}
        >
          <h3 className={`text-lg font-semibold mb-6 flex items-center ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            <ArrowTrendingUpIcon className="w-5 h-5 mr-2 text-indigo-500" />
            Monthly Application Trends
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'} />
              <XAxis dataKey="month" stroke={theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)'} />
              <YAxis stroke={theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)'} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="applications" fill="#6366F1" name="Applications" radius={[4, 4, 0, 0]} />
              <Bar dataKey="interviews" fill="#8B5CF6" name="Interviews" radius={[4, 4, 0, 0]} />
              <Line type="monotone" dataKey="hired" stroke="#10B981" name="Hires" strokeWidth={2} dot={{ r: 4 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Skills Analysis */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`backdrop-blur-xl rounded-2xl border p-6 shadow-xl ${
            theme === 'dark'
              ? 'bg-white/10 border-white/20'
              : 'bg-white/80 border-gray-200'
          }`}
        >
          <h3 className={`text-lg font-semibold mb-6 flex items-center ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            <AcademicCapIcon className="w-5 h-5 mr-2 text-amber-500" />
            Most In-Demand Skills
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={skillsData} layout="vertical" margin={{ left: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'} />
              <XAxis type="number" stroke={theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)'} />
              <YAxis dataKey="skill" type="category" stroke={theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)'} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {skillsData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Middle Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Candidate Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`backdrop-blur-xl rounded-2xl border p-6 shadow-xl ${
            theme === 'dark'
              ? 'bg-white/10 border-white/20'
              : 'bg-white/80 border-gray-200'
          }`}
        >
          <h3 className={`text-lg font-semibold mb-6 flex items-center ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            <UsersIcon className="w-5 h-5 mr-2 text-blue-500" />
            Candidate Status Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={candidateStatusData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {candidateStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {candidateStatusData.map((entry, index) => (
              <div key={index} className="flex items-center">
                <div
                  className="w-3 h-3 rounded-full mr-2"
                  style={{ backgroundColor: entry.color }}
                />
                <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  {entry.name}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Experience Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`backdrop-blur-xl rounded-2xl border p-6 shadow-xl ${
            theme === 'dark'
              ? 'bg-white/10 border-white/20'
              : 'bg-white/80 border-gray-200'
          }`}
        >
          <h3 className={`text-lg font-semibold mb-6 flex items-center ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            <BriefcaseIcon className="w-5 h-5 mr-2 text-amber-500" />
            Candidate Experience Levels
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={experienceData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'} />
              <XAxis dataKey="range" stroke={theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)'} />
              <YAxis stroke={theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)'} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Location Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`backdrop-blur-xl rounded-2xl border p-6 shadow-xl ${
          theme === 'dark'
            ? 'bg-white/10 border-white/20'
            : 'bg-white/80 border-gray-200'
        }`}
      >
        <h3 className={`text-lg font-semibold mb-6 flex items-center ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          <MapPinIcon className="w-5 h-5 mr-2 text-red-500" />
          Applicant Geographic Distribution
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={locationData} layout="vertical" margin={{ left: 30 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'} />
            <XAxis type="number" stroke={theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)'} />
            <YAxis dataKey="location" type="category" stroke={theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)'} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="applicants" radius={[0, 4, 4, 0]}>
              {locationData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
};

export default Analytics;
