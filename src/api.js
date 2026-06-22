import axios from "axios";

// Axios instance
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

// Handle 401
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default API;

/* ------------------------------
   AUTH APIs
------------------------------ */
export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);

/* ------------------------------
   CANDIDATE APIs
------------------------------ */
export const fetchCandidates = () => API.get("/candidates");
export const addCandidate = (data) => API.post("/candidates", data);
export const updateCandidate = (id, data) => API.put(`/candidates/${id}`, data);
export const updateCandidateStatus = (id, status) =>
  API.patch(`/candidates/${id}`, { status });

export const deleteCandidate = (id) => API.delete(`/candidates/${id}`);
export const fetchCandidateById = (id) => API.get(`/candidates/${id}`);
export const getCandidateById = (id) => API.get(`/candidates/${id}`);
export const getAllCandidates = () => API.get("/candidates");

/* ------------------------------
   NOTIFICATION APIs
------------------------------ */
export const fetchNotificationsAPI = () => API.get("/notifications");
export const addNotificationAPI = (data) => API.post("/notifications", data);
export const markNotificationAsReadAPI = (id) => API.put(`/notifications/${id}/read`);
export const markAllNotificationsAsReadAPI = () => API.put("/notifications/read-all");
export const clearNotificationsAPI = () => API.delete("/notifications");

/* ------------------------------
   HR ANALYTICS APIs
------------------------------ */
export const getHrAnalytics = () => API.get('/hr-analytics');
export const addHrAnalyticsData = (data) => API.post('/hr-analytics', data);

/* ------------------------------
   INTERVIEW APIs - UPDATED WITH NEW FIELDS
------------------------------ */

// Get all interviews with optional filters
export const fetchInterviews = (filters = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.keys(filters).forEach(key => {
    if (filters[key] !== undefined && filters[key] !== null) {
      queryParams.append(key, filters[key]);
    }
  });
  
  const url = queryParams.toString() 
    ? `/interviews?${queryParams.toString()}`
    : '/interviews';
  
  return API.get(url);
};

// Schedule new interview with extended fields
export const scheduleInterview = (interviewData) => API.post("/interviews", interviewData);

// ADD THIS LINE - alias for scheduleInterview to maintain compatibility
export const addInterview = scheduleInterview;

// Update interview with extended fields
export const updateInterview = (id, interviewData) => API.put(`/interviews/${id}`, interviewData);

// Delete interview
export const deleteInterview = (id) => API.delete(`/interviews/${id}`);


// NEW: Get interviews by candidate ID
export const fetchInterviewsByCandidate = (candidateId) => 
  API.get(`/interviews?candidate=${candidateId}`);

// NEW: Get upcoming interviews
export const fetchUpcomingInterviews = () => 
  API.get('/interviews?upcoming=true');

// NEW: Get interviews by status
export const fetchInterviewsByStatus = (status) => 
  API.get(`/interviews?status=${status}`);

// NEW: Reschedule interview (specialized update)
export const rescheduleInterview = (id, newDate, newTime) => {
  const updatedDate = new Date(`${newDate}T${newTime}`);
  return API.put(`/interviews/${id}`, { 
    date: updatedDate,
    status: 'rescheduled'
  });
};

// NEW: Cancel interview
export const cancelInterview = (id, reason = '') => 
  API.put(`/interviews/${id}`, { 
    status: 'cancelled',
    additionalNotes: reason ? `Cancelled: ${reason}` : 'Interview cancelled'
  });

// NEW: Mark interview as completed
export const completeInterview = (id, feedback = '') => 
  API.put(`/interviews/${id}`, { 
    status: 'completed',
    additionalNotes: feedback ? `Completed: ${feedback}` : 'Interview completed'
  });

// NEW: Send interview reminder email
export const sendInterviewReminder = (interviewId) => 
  API.post(`/interviews/${interviewId}/reminder`);

/* ------------------------------
   EMAIL APIs (for interview notifications)
------------------------------ */

// NEW: Send interview email manually
export const sendInterviewEmailAPI = (interviewId) => 
  API.post(`/emails/interview/${interviewId}`);

// NEW: Test email configuration
export const testEmailConfigAPI = () => 
  API.get('/emails/test-config');

/* ------------------------------
   REPORT APIs
------------------------------ */
export const deleteReportTemplate = (templateId) => {
  return API.delete(`/reports/templates/${templateId}`);
};

/* ------------------------------
   ANALYTICS APIs
------------------------------ */
export const fetchAnalyticsTrends = async () => {
  try {
    const { data } = await API.get("/analytics/trends");
    return data;
  } catch (err) {
    console.error("Failed to fetch trends:", err);
    return [];
  }
};

export const fetchSkillsData = async () => {
  try {
    const { data } = await API.get("/analytics/skills");
    return data;
  } catch (err) {
    console.error("Failed to fetch skills:", err);
    return [];
  }
};

export const fetchDepartmentData = async () => {
  try {
    const { data } = await API.get("/analytics/departments");
    return data;
  } catch (err) {
    console.error("Failed to fetch departments:", err);
    return [];
  }
};

export const fetchConversionData = async () => {
  try {
    const { data } = await API.get("/analytics/conversion");
    return data;
  } catch (err) {
    console.error("Failed to fetch conversion data:", err);
    return [];
  }
};

export const fetchExperienceData = async () => {
  try {
    const { data } = await API.get("/analytics/experience");
    return data;
  } catch (err) {
    console.error("Failed to fetch experience data:", err);
    return [];
  }
};

/* ------------------------------
   USER APIs
------------------------------ */
export const fetchUsersAPI = (filters = {}) => {
  const queryString = new URLSearchParams(filters).toString();
  return API.get(`/users?${queryString}`);
};

export const updatePasswordAPI = (id, data) =>
  API.put(`/users/${id}/password`, data);

export const fetchUserByIdAPI = (id) => API.get(`/users/${id}`);
export const addUserAPI = (userData) => API.post("/users", userData);
export const updateUserAPI = (id, userData) => API.put(`/users/${id}`, userData);
export const deleteUserAPI = (id) => API.delete(`/users/${id}`);