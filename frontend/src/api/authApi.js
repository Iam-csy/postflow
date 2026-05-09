import axiosInstance from './axiosInstance';

export const loginUser = (data) => axiosInstance.post('/api/auth/login', data);
export const signupUser = (data) => axiosInstance.post('/api/auth/signup', data);
export const updatePassword = (data) => axiosInstance.put('/api/auth/update-password', data);
