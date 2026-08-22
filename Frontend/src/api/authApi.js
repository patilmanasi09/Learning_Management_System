import axiosInstance from "./axiosInstance";

export const registerApi = (data) => axiosInstance.post("/auth/register", data);
export const loginApi = (data) => axiosInstance.post("/auth/login", data);
export const logoutApi = () => axiosInstance.post("/auth/logout");
export const getProfileApi = () => axiosInstance.get("/auth/profile");
export const forgotPasswordApi = (data) => axiosInstance.post("/auth/forgot-password", data);
export const resetPasswordApi = (data) => axiosInstance.post("/auth/reset-password", data);
export const getAllUsersApi = (params) => axiosInstance.get("/auth/users", { params });
export const toggleUserStatusApi = (id) => axiosInstance.put(`/auth/users/${id}/status`);