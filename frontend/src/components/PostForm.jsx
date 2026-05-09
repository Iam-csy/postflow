import React, { useState } from 'react';
import { usePosts } from '../context/PostContext';
import styles from './PostForm.module.css';

const PostForm = () => {
  const { addPost } = usePosts();
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return setError('Write something first');
    setSubmitting(true);
    setError('');
    try {
      await addPost(content.trim());
      setContent('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <textarea
        className={styles.textarea}
        placeholder="What's on your mind?"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
        maxLength={1000}
        disabled={submitting}
      />
      <div className={styles.footer}>
        <span className={styles.charCount}>{content.length}/1000</span>
        <div className={styles.right}>
          {error && <span className={styles.error}>{error}</span>}
          <button type="submit" disabled={submitting || !content.trim()} className={styles.btn}>
            {submitting ? 'Posting…' : 'Post'}
          </button>
        </div>
      </div>
    </form>
  );
};

export default PostForm;
