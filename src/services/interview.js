import API from "../api";

export const scheduleInterview = (data) => API.post("/interviews", data);
export const getInterviews = () => API.get("/interviews");
export const updateInterview = (id, data) => API.put(`/interviews/${id}`, data);
export const deleteInterview = (id) => API.delete(`/interviews/${id}`);
