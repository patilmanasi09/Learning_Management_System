import axiosInstance from "./axiosInstance";

export const enrollApi = (courseId) => axiosInstance.post("/enrollments", { courseId });
export const getMyEnrollmentsApi = () => axiosInstance.get("/enrollments/student");
export const getCourseEnrollmentsApi = (courseId) => axiosInstance.get(`/enrollments/course/${courseId}`);
export const updateProgressApi = (data) => axiosInstance.put("/enrollments/progress", data);