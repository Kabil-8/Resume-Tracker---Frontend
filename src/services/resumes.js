import API from "../api";

export const createResume = (data) => API.post("/resumes", data);
export const getResumes = () => API.get("/resumes");
export const updateResume = (id, data) => API.put(`/resumes/${id}`, data);
export const deleteResume = (id) => API.delete(`/resumes/${id}`);
