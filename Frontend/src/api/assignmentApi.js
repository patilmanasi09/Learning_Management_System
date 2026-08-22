import axiosInstance from "./axiosInstance";

export const createAssignmentApi = (data) => axiosInstance.post("/assignments", data);
export const getAssignmentsApi = (courseId) => axiosInstance.get(`/assignments/${courseId}`);
export const submitAssignmentApi = (formData) =>
  axiosInstance.post("/assignments/submissions", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const getMySubmissionsApi = () => axiosInstance.get("/assignments/submissions/student");
export const getSubmissionsForAssignmentApi = (assignmentId) =>
  axiosInstance.get(`/assignments/submissions/assignment/${assignmentId}`);
export const evaluateSubmissionApi = (id, data) =>
  axiosInstance.put(`/assignments/submissions/${id}/evaluate`, data);