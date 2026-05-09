import axiosInstance from './axiosInstance';

export const fetchUserProfile = (id) => axiosInstance.get(`/api/users/${id}`);
export const toggleFollow = (id) => axiosInstance.put(`/api/users/${id}/follow`);
