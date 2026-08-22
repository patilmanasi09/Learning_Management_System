import axiosInstance from "./axiosInstance";

export const createQuizApi = (data) => axiosInstance.post("/quizzes", data);
export const getQuizzesApi = (courseId) => axiosInstance.get(`/quizzes/${courseId}`);
export const submitQuizApi = (data) => axiosInstance.post("/quizzes/submit", data);
export const getQuizResultsApi = (quizId) => axiosInstance.get(`/quizzes/result/${quizId}`);
export const getQuizByIdApi = (quizId) => axiosInstance.get(`/quizzes/single/${quizId}`);