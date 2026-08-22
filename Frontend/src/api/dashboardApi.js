import axiosInstance from "./axiosInstance";

export const getAdminDashboardApi = () => axiosInstance.get("/dashboard/admin");
export const getInstructorDashboardApi = () => axiosInstance.get("/dashboard/instructor");
export const getStudentDashboardApi = () => axiosInstance.get("/dashboard/student");