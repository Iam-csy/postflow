import React, { createContext, useContext, useState, useCallback } from 'react';
import { fetchPosts, createPost, updatePost, deletePost, likePost as apiLikePost, addComment as apiAddComment } from '../api/postApi';

const PostContext = createContext(null);

export const PostProvider = ({ children }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchPosts();
      setPosts(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, []);

  const addPost = async (content) => {
    const res = await createPost({ content });
    setPosts((prev) => [res.data, ...prev]);
    return res.data;
  };

  const editPost = async (id, content) => {
    const res = await updatePost(id, { content });
    setPosts((prev) => prev.map((p) => (p._id === id ? res.data : p)));
    return res.data;
  };

  const removePost = async (id) => {
    await deletePost(id);
    setPosts((prev) => prev.filter((p) => p._id !== id));
  };

  const toggleLike = async (id) => {
    const res = await apiLikePost(id);
    setPosts((prev) => prev.map((p) => (p._id === id ? res.data : p)));
    return res.data;
  };

  const postComment = async (id, content) => {
    const res = await apiAddComment(id, { content });
    setPosts((prev) => prev.map((p) => (p._id === id ? res.data : p)));
    return res.data;
  };

  const clearPosts = useCallback(() => {
    setPosts([]);
    setError(null);
  }, []);

  return (
    <PostContext.Provider value={{ 
      posts, 
      loading, 
      error, 
      loadPosts, 
      addPost, 
      createPost: addPost,
      editPost, 
      updatePost: editPost,
      removePost, 
      deletePost: removePost,
      toggleLike,
      postComment,
      clearPosts 
    }}>
      {children}
    </PostContext.Provider>
  );
};

export const usePosts = () => {
  const ctx = useContext(PostContext);
  if (!ctx) throw new Error('usePosts must be used within PostProvider');
  return ctx;
};
