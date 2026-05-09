import React, { useState } from 'react';
import { usePosts } from '../context/PostContext';
import { useAuth } from '../context/AuthContext';
import './CreatePost.css';

const CreatePost = () => {
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { createPost } = usePosts();
  const { user } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setError('');
    try {
      await createPost(trimmed);
      setContent('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit(e);
    }
  };

  return (
    <div className="create-post">
      <div className="create-post-header">
        <span className="create-post-avatar">{user?.name?.[0]?.toUpperCase()}</span>
        <span className="create-post-label">New post</span>
      </div>
      <form onSubmit={handleSubmit}>
        <textarea
          className="create-post-input"
          placeholder="Write something…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={500}
          disabled={submitting}
          rows={3}
        />
        <div className="create-post-footer">
          <div className="create-post-hints">
            <span className="char-count">{content.length}/500</span>
            <span className="hint">⌘↵ to post</span>
          </div>
          {error && <span className="create-error">{error}</span>}
          <button
            type="submit"
            className="btn-post"
            disabled={submitting || !content.trim()}
          >
            {submitting ? 'Posting…' : 'Post'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePost;
