import axiosInstance from "./axiosInstance";

export const getCoursesApi = (params) => axiosInstance.get("/courses", { params });
export const getCourseByIdApi = (id) => axiosInstance.get(`/courses/${id}`);
export const createCourseApi = (formData) =>
  axiosInstance.post("/courses", formData, { headers: { "Content-Type": "multipart/form-data" } });
export const updateCourseApi = (id, formData) =>
  axiosInstance.put(`/courses/${id}`, formData, { headers: { "Content-Type": "multipart/form-data" } });
export const deleteCourseApi = (id) => axiosInstance.delete(`/courses/${id}`);