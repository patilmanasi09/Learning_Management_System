import axiosInstance from "./axiosInstance";

export const getLecturesApi = (courseId) => axiosInstance.get(`/lectures/${courseId}`);
export const createLectureApi = (formData) =>
  axiosInstance.post("/lectures", formData, { headers: { "Content-Type": "multipart/form-data" } });
export const updateLectureApi = (id, formData) =>
  axiosInstance.put(`/lectures/${id}`, formData, { headers: { "Content-Type": "multipart/form-data" } });
export const deleteLectureApi = (id) => axiosInstance.delete(`/lectures/${id}`);