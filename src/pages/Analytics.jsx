import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import * as XLSX from "xlsx";
import { fetchCandidates } from "../store/slices/candidateSlice";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Bar,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
  ComposedChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";
import {
  TrendingUp,
  Users,
  Briefcase,
  MapPin,
  Calendar,
  DollarSign,
  Star,
  Award,
  Code,
  Clock,
  Download,
  Filter,
  X,
  Upload,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Target,
  BarChart3,
  PieChart as PieChartIcon
} from "lucide-react";

// Professional color palette
const CHART_COLORS = [
  "#4F46E5", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6",
  "#06B6D4", "#EC4899", "#F97316", "#14B8A6", "#64748B"
];

// Custom tooltip component
const CustomTooltip = ({ active, payload, label, isDarkMode }) => {
  if (active && payload && payload.length) {
    return (
      <div
        className={`p-4 rounded-xl shadow-xl border backdrop-blur-sm ${
          isDarkMode
            ? 'bg-gray-800/90 border-gray-700 text-white'
            : 'bg-white/95 border-gray-200 text-gray-900'
        }`}
      >
        <p className={`font-bold mb-2 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="flex items-center gap-2 text-sm">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            ></span>
            {entry.name}: <span className="font-semibold">{entry.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// Metric radial bar component
const MetricRadialBar = ({ value, max, label, icon: Icon, color, isDarkMode }) => {
  const percentage = (value / max) * 100;
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="50%"
            cy="50%"
            r="40"
            stroke={isDarkMode ? "#374151" : "#E5E7EB"}
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx="50%"
            cy="50%"
            r="40"
            stroke={color}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            {value}
          </span>
        </div>
      </div>
      <div className="flex items-center mt-3">
        <Icon className={`h-4 w-4 mr-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
        <span className={`text-xs font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>{label}</span>
      </div>
    </div>
  );
};

// Stats card component
const StatsCard = ({ title, value, change, icon: Icon, color, isDarkMode }) => {
  const colorClasses = {
    blue: isDarkMode ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-600',
    green: isDarkMode ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-600',
    amber: isDarkMode ? 'bg-amber-900/30 text-amber-400' : 'bg-amber-100 text-amber-600',
    purple: isDarkMode ? 'bg-purple-900/30 text-purple-400' : 'bg-purple-100 text-purple-600',
    indigo: isDarkMode ? 'bg-indigo-900/30 text-indigo-400' : 'bg-indigo-100 text-indigo-600',
  };

  return (
    <div
      className={`p-5 rounded-2xl border backdrop-blur-sm ${
        isDarkMode
          ? 'bg-gray-800/80 border-gray-700'
          : 'bg-white/80 border-gray-200'
      } shadow-md`}
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{title}</h3>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {change && (
            <p className={`text-xs mt-2 flex items-center ${
              change.includes('+')
                ? 'text-green-600 dark:text-green-400'
                : 'text-red-600 dark:text-red-400'
            }`}>
              <TrendingUp className="h-3 w-3 mr-1" /> {change}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
};

// Expandable chart section component
const ExpandableChartSection = ({ title, icon: Icon, children, isDarkMode, defaultExpanded = true }) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <div
      className={`rounded-2xl overflow-hidden border ${
        isDarkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-white border-gray-200'
      } shadow-lg`}
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-full p-5 flex justify-between items-center text-left ${
          isDarkMode ? 'hover:bg-gray-700/50' : 'hover:bg-gray-50'
        } transition-colors duration-200`}
      >
        <div className="flex items-center">
          <Icon className={`h-5 w-5 mr-3 ${
            title.includes('Status') ? 'text-indigo-500' :
            title.includes('Experience') ? 'text-amber-500' :
            title.includes('Trend') ? 'text-purple-500' :
            title.includes('Location') ? 'text-rose-500' :
            title.includes('Source') ? 'text-emerald-500' :
            title.includes('Skills') ? 'text-blue-500' :
            title.includes('Salary') ? 'text-cyan-500' : 'text-gray-500'
          }`} />
          <h2 className="text-lg font-semibold">{title}</h2>
        </div>
        <div>
          {isExpanded ? (
            <ChevronUp className="h-5 w-5 text-gray-500" />
          ) : (
            <ChevronDown className="h-5 w-5 text-gray-500" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="p-5 pt-0">
          {children}
        </div>
      )}
    </div>
  );
};

const Analytics = () => {
  const dispatch = useDispatch();
  const { candidates, isLoading } = useSelector((state) => state.candidates);
  const { theme } = useSelector((state) => state.ui);
  const isDarkMode = theme === 'dark';

  const [timeFilter, setTimeFilter] = useState("all");
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    dispatch(fetchCandidates());
  }, [dispatch]);

  const handleExport = () => {
    const filteredForExport = candidates.filter(candidate => {
      if (!startDate || !endDate) return true;
      const appliedDate = new Date(candidate.appliedDate);
      const start = new Date(startDate);
      const end = new Date(endDate);
      return appliedDate >= start && appliedDate <= end;
    });

    const dataToExport = filteredForExport.map(c => ({
      "Name": c.name,
      "Email": c.email,
      "Role": c.role,
      "Status": c.status,
      "Applied Date": new Date(c.appliedDate).toLocaleDateString(),
      "Experience (Years)": c.experience,
      "Expected Salary (LPA)": c.expectedSalary,
      "Location": c.location,
      "Source": c.source,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Candidates");
    XLSX.writeFile(workbook, "candidates_analytics.xlsx");

    setIsExportModalOpen(false);
  };

  if (isLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <div className="rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto animate-spin"></div>
          <p className={`mt-4 text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Loading analytics data...</p>
        </div>
      </div>
    );
  }

  if (!candidates || candidates.length === 0) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center p-8 rounded-2xl shadow-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">No Candidate Data</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-4">There's no candidate data available for analytics.</p>
          <button
            onClick={() => dispatch(fetchCandidates())}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Refresh Data
          </button>
        </div>
      </div>
    );
  }

  // Filter candidates based on time selection
  const filteredCandidates = candidates.filter(candidate => {
    if (timeFilter === "all") return true;

    const appliedDate = new Date(candidate.appliedDate);
    const now = new Date();
    const diffTime = Math.abs(now - appliedDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    switch (timeFilter) {
      case "7days": return diffDays <= 7;
      case "30days": return diffDays <= 30;
      case "90days": return diffDays <= 90;
      default: return true;
    }
  });

  // Calculate statistics
  const totalCandidates = filteredCandidates.length;
  const hiredCandidates = filteredCandidates.filter(c => c.status === "Hired" || c.status === "hired").length;
  const interviewRate = totalCandidates > 0 ? (filteredCandidates.filter(c =>
    ["Interview Scheduled", "Shortlisted", "Hired", "hired", "shortlisted"].includes(c.status)).length / totalCandidates * 100).toFixed(1) : 0;

  const avgScreeningScore = totalCandidates > 0
    ? (filteredCandidates.reduce((sum, c) => sum + (c.screeningScore || 0), 0) / totalCandidates).toFixed(1)
    : 0;

  const candidatesWithHireTime = filteredCandidates.filter(c => c.timeToHire);
  const avgTimeToHire = candidatesWithHireTime.length > 0
    ? (candidatesWithHireTime.reduce((sum, c) => sum + c.timeToHire, 0) / candidatesWithHireTime.length).toFixed(1)
    : 0;

  // 1️⃣ Status distribution
  const statusData = filteredCandidates.reduce((acc, candidate) => {
    const key = candidate.status || "New Application";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const statusChartData = Object.keys(statusData).map((key) => ({
    name: key,
    value: statusData[key],
  }));

  // 2️⃣ Experience breakdown
  const expRanges = { "0-2": 0, "3-5": 0, "6-10": 0, "10+": 0 };
  filteredCandidates.forEach((c) => {
    let expValue = c.experience;
    if (typeof expValue === 'string') {
      const numericMatch = expValue.match(/\d+/);
      expValue = numericMatch ? parseInt(numericMatch[0]) : 0;
    }

    if (expValue <= 2) expRanges["0-2"]++;
    else if (expValue <= 5) expRanges["3-5"]++;
    else if (expValue <= 10) expRanges["6-10"]++;
    else expRanges["10+"]++;
  });
  const expChartData = Object.keys(expRanges).map((range) => ({
    range,
    count: expRanges[range],
  }));

  // 3️⃣ Location distribution
  const locationData = filteredCandidates.reduce((acc, c) => {
    if (!c.location) return acc;
    acc[c.location] = (acc[c.location] || 0) + 1;
    return acc;
  }, {});
  const sortedLocations = Object.entries(locationData)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([location, count]) => ({ location, count }));

  // 4️⃣ Skills distribution
  const skillsData = filteredCandidates.reduce((acc, c) => {
    if (c.keySkills && Array.isArray(c.keySkills)) {
      c.keySkills.forEach(skill => {
        acc[skill] = (acc[skill] || 0) + 1;
      });
    }
    return acc;
  }, {});
  const topSkills = Object.entries(skillsData)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([skill, count]) => ({ skill, count }));

  // 5️⃣ Application trend (last 30 days)
  const last30Days = [...Array(30)].map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return date.toISOString().split('T')[0];
  }).reverse();

  const applicationTrendData = last30Days.map(date => {
    const count = filteredCandidates.filter(c => {
      const appliedDate = new Date(c.appliedDate).toISOString().split('T')[0];
      return appliedDate === date;
    }).length;
    return { date: date.substring(5), applications: count };
  });

  // 6️⃣ Source distribution
  const sourceData = filteredCandidates.reduce((acc, c) => {
    const source = c.source || "Other";
    acc[source] = (acc[source] || 0) + 1;
    return acc;
  }, {});
  const sourceChartData = Object.keys(sourceData).map(source => ({
    source,
    count: sourceData[source],
  }));

  // 7️⃣ Salary distribution by role
  const roleSalaryData = filteredCandidates.reduce((acc, c) => {
    if (!c.role || !c.expectedSalary) return acc;

    if (!acc[c.role]) {
      acc[c.role] = {
        total: 0,
        count: 0,
        min: Infinity,
        max: -Infinity
      };
    }

    // Handle both string and number salary values
    let salaryValue = c.expectedSalary;
    if (typeof salaryValue === 'string') {
      const numericMatch = salaryValue.match(/\d+/);
      salaryValue = numericMatch ? parseInt(numericMatch[0]) : 0;
    }

    acc[c.role].total += salaryValue;
    acc[c.role].count++;
    acc[c.role].min = Math.min(acc[c.role].min, salaryValue);
    acc[c.role].max = Math.max(acc[c.role].max, salaryValue);

    return acc;
  }, {});

  const salaryByRoleData = Object.keys(roleSalaryData)
    .filter(role => roleSalaryData[role].count > 0)
    .map(role => ({
      role,
      average: Math.round(roleSalaryData[role].total / roleSalaryData[role].count),
      min: roleSalaryData[role].min,
      max: roleSalaryData[role].max
    }))
    .slice(0, 6);

  return (
    <div
      className={`min-h-screen p-6 transition-colors duration-300 ${
        isDarkMode
          ? 'bg-gradient-to-br from-[#0B0E11] to-[#111418] text-white'
          : 'bg-gradient-to-br from-slate-50 to-blue-50 text-gray-900'
      }`}
    >

      {/* Background Gradient */}
      <div
        className={`absolute inset-0 z-0 transition-opacity duration-500 ${
          isDarkMode
            ? 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/10 via-transparent to-transparent'
            : 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-200/50 via-transparent to-transparent'
        }`}
      ></div>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 relative z-10">
        <div>
          <h1  className="font-bold text-3xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Talent Analytics
          </h1>
          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Data-driven insights for your recruitment pipeline
          </p>
        </div>

        <div className="flex gap-3 flex-wrap">
          <div
            className={`relative rounded-xl ${isDarkMode ? 'bg-gray-800/80' : 'bg-white/80'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} shadow-sm backdrop-blur-sm`}
          >
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value)}
              className={`pl-10 pr-8 py-2.5 appearance-none bg-transparent rounded-xl ${isDarkMode ? 'text-white' : 'text-gray-800'} cursor-pointer text-sm`}
            >
              <option value="all">All Time</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="90days">Last 90 Days</option>
            </select>
          </div>

          <button
            onClick={() => setIsExportModalOpen(true)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl ${isDarkMode ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-indigo-600 hover:bg-indigo-700'} text-white transition-colors shadow-md text-sm`}
          >
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8 relative z-10">
        <StatsCard
          title="Total Candidates"
          value={totalCandidates}
          change="+12% from last month"
          icon={Users}
          color="blue"
          isDarkMode={isDarkMode}
        />
        <StatsCard
          title="Hired"
          value={hiredCandidates}
          change="+8% from last month"
          icon={Award}
          color="green"
          isDarkMode={isDarkMode}
        />
        <StatsCard
          title="Interview Rate"
          value={`${interviewRate}%`}
          change="+5% from last month"
          icon={TrendingUp}
          color="amber"
          isDarkMode={isDarkMode}
        />
        <StatsCard
          title="Avg. Screening"
          value={`${avgScreeningScore}/100`}
          change="+0.8 from last month"
          icon={Star}
          color="purple"
          isDarkMode={isDarkMode}
        />
      </div>

      {/* Performance Metrics */}
      <div className={`p-6 rounded-2xl shadow-lg border mb-8 ${isDarkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-white/80 border-gray-200'} backdrop-blur-sm relative z-10`}>
        <h2 className="text-xl font-semibold mb-6 flex items-center">
          <Target className="mr-2 h-5 w-5 text-indigo-500" /> Performance Metrics
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <MetricRadialBar
            value={hiredCandidates}
            max={totalCandidates}
            label="Hire Rate"
            icon={Award}
            color="#10B981"
            isDarkMode={isDarkMode}
          />
          <MetricRadialBar
            value={parseFloat(interviewRate)}
            max={100}
            label="Interview Rate"
            icon={TrendingUp}
            color="#3B82F6"
            isDarkMode={isDarkMode}
          />
          <MetricRadialBar
            value={parseFloat(avgScreeningScore)}
            max={10}
            label="Avg. Screening"
            icon={Star}
            color="#8B5CF6"
            isDarkMode={isDarkMode}
          />
          <MetricRadialBar
            value={parseFloat(avgTimeToHire)}
            max={30}
            label="Days to Hire"
            icon={Clock}
            color="#F59E0B"
            isDarkMode={isDarkMode}
          />
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 relative z-10">
        {/* Status Distribution */}
        <ExpandableChartSection
          title="Candidate Status Distribution"
          icon={PieChartIcon}
          isDarkMode={isDarkMode}
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={50}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {statusChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip isDarkMode={isDarkMode} />} />
                <Legend 
                  layout="vertical" 
                  verticalAlign="middle" 
                  align="right"
                  wrapperStyle={{ fontSize: '12px', paddingLeft: '10px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ExpandableChartSection>

        {/* Experience Distribution */}
        <ExpandableChartSection
          title="Experience Distribution"
          icon={Briefcase}
          isDarkMode={isDarkMode}
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={expChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#4B5563" : "#E5E7EB"} vertical={false} />
                <XAxis dataKey="range" stroke={isDarkMode ? "#E5E7EB" : "#374151"} fontSize={12} />
                <YAxis stroke={isDarkMode ? "#E5E7EB" : "#374151"} fontSize={12} />
                <Tooltip content={<CustomTooltip isDarkMode={isDarkMode} />} />
                <Bar dataKey="count" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ExpandableChartSection>

        {/* Application Trend */}
        <ExpandableChartSection
          title="Application Trend (Last 30 Days)"
          icon={Calendar}
          isDarkMode={isDarkMode}
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={applicationTrendData}>
                <defs>
                  <linearGradient id="colorApplications" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#4B5563" : "#E5E7EB"} vertical={false} />
                <XAxis dataKey="date" stroke={isDarkMode ? "#E5E7EB" : "#374151"} fontSize={12} />
                <YAxis stroke={isDarkMode ? "#E5E7EB" : "#374151"} fontSize={12} />
                <Tooltip content={<CustomTooltip isDarkMode={isDarkMode} />} />
                <Area type="monotone" dataKey="applications" stroke="#8B5CF6" fill="url(#colorApplications)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ExpandableChartSection>

        {/* Top Locations */}
        <ExpandableChartSection
          title="Top Locations"
          icon={MapPin}
          isDarkMode={isDarkMode}
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sortedLocations} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#4B5563" : "#E5E7EB"} horizontal={true} vertical={false} />
                <XAxis type="number" stroke={isDarkMode ? "#E5E7EB" : "#374151"} fontSize={12} />
                <YAxis 
                  type="category" 
                  dataKey="location" 
                  stroke={isDarkMode ? "#E5E7EB" : "#374151"} 
                  width={80} 
                  fontSize={12}
                  tick={{ fill: isDarkMode ? '#E5E7EB' : '#374151' }}
                />
                <Tooltip content={<CustomTooltip isDarkMode={isDarkMode} />} />
                <Bar dataKey="count" fill="#EF4444" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ExpandableChartSection>

        {/* Source Distribution */}
        <ExpandableChartSection
          title="Source Distribution"
          icon={BarChart3}
          isDarkMode={isDarkMode}
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sourceChartData}
                  dataKey="count"
                  nameKey="source"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={50}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {sourceChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip isDarkMode={isDarkMode} />} />
                <Legend 
                  layout="vertical" 
                  verticalAlign="middle" 
                  align="right"
                  wrapperStyle={{ fontSize: '12px', paddingLeft: '10px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ExpandableChartSection>

        {/* Top Skills */}
        <ExpandableChartSection
          title="Top Skills"
          icon={Code}
          isDarkMode={isDarkMode}
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topSkills} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#4B5563" : "#E5E7EB"} horizontal={true} vertical={false} />
                <XAxis type="number" stroke={isDarkMode ? "#E5E7EB" : "#374151"} fontSize={12} />
                <YAxis 
                  type="category" 
                  dataKey="skill" 
                  stroke={isDarkMode ? "#E5E7EB" : "#374151"} 
                  width={100} 
                  fontSize={12}
                  tick={{ fill: isDarkMode ? '#E5E7EB' : '#374151' }}
                />
                <Tooltip content={<CustomTooltip isDarkMode={isDarkMode} />} />
                <Bar dataKey="count" fill="#3B82F6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ExpandableChartSection>

        {/* Salary by Role */}
        <ExpandableChartSection
          title="Salary Expectations by Role"
          icon={DollarSign}
          isDarkMode={isDarkMode}
        >
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart 
                data={salaryByRoleData} 
                margin={{ top: 10, right: 30, left: 20, bottom: 80 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#4B5563" : "#E5E7EB"} vertical={false} />
                <XAxis 
                  dataKey="role" 
                  stroke={isDarkMode ? "#E5E7EB" : "#374151"} 
                  angle={-45} 
                  textAnchor="end" 
                  height={70} 
                  fontSize={12}
                  tick={{ fill: isDarkMode ? '#E5E7EB' : '#374151' }}
                />
                <YAxis stroke={isDarkMode ? "#E5E7EB" : "#374151"} fontSize={12} />
                <Tooltip content={<CustomTooltip isDarkMode={isDarkMode} />} />
                <Bar dataKey="average" fill="#06B6D4" name="Average Salary" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="min" stroke="#EF4444" name="Minimum" strokeDasharray="5 5" />
                <Line type="monotone" dataKey="max" stroke="#10B981" name="Maximum" strokeDasharray="5 5" />
                <Legend 
                  verticalAlign="bottom" 
                  height={36}
                  wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ExpandableChartSection>
      </div>

      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
          <div
            className={`p-6 rounded-2xl shadow-2xl w-11/12 md:w-1/3 max-w-md ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold flex items-center">
                <Upload className="w-6 h-6 mr-2 text-indigo-500" /> Export Data
              </h3>
              <button
                onClick={() => setIsExportModalOpen(false)}
                className={`p-2 rounded-full ${isDarkMode ? 'text-gray-400 hover:bg-white/10' : 'text-gray-500 hover:bg-gray-100'} transition-colors`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className={`mb-4 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Select a date range to export candidate data to an Excel file.</p>
            <div className="flex flex-col gap-4">
              <div>
                <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>From Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} text-sm`}
                />
              </div>
              <div>
                <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>To Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} text-sm`}
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={() => setIsExportModalOpen(false)}
                className={`px-4 py-2 rounded-lg ${isDarkMode ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'} transition-colors text-sm`}
              >
                Cancel
              </button>
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm"
              >
                Export Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;