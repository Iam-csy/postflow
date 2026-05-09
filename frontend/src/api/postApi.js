import axiosInstance from './axiosInstance';

export const fetchPosts = () => axiosInstance.get('/api/posts');
export const createPost = (data) => axiosInstance.post('/api/posts', data);
export const updatePost = (id, data) => axiosInstance.put(`/api/posts/${id}`, data);
export const deletePost = (id) => axiosInstance.delete(`/api/posts/${id}`);
export const likePost = (id) => axiosInstance.put(`/api/posts/${id}/like`);
export const addComment = (id, data) => axiosInstance.post(`/api/posts/${id}/comment`, data);
