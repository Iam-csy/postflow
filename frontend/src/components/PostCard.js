import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePosts } from '../context/PostContext';
import './PostCard.css';

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now - date) / 1000);

  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const PostCard = ({ post }) => {
  const { user } = useAuth();
  const { updatePost, deletePost, toggleLike, postComment } = usePosts();
  
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isCommenting, setIsCommenting] = useState(false);

  const isLiked = post.likes?.includes(user?._id);

  const handleEdit = () => {
    setEditContent(post.content);
    setIsEditing(true);
    setError('');
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditContent(post.content);
    setError('');
  };

  const handleSaveEdit = async () => {
    const trimmed = editContent.trim();
    if (!trimmed) {
      setError('Post cannot be empty.');
      return;
    }
    if (trimmed === post.content) {
      setIsEditing(false);
      return;
    }
    setIsSaving(true);
    setError('');
    try {
      await updatePost(post._id, trimmed);
      setIsEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update post.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    setIsDeleting(true);
    try {
      await deletePost(post._id);
    } catch (err) {
      setIsDeleting(false);
      alert(err.response?.data?.message || 'Failed to delete post.');
    }
  };

  const handleLike = async () => {
    try {
      await toggleLike(post._id);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to like post.');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    
    setIsCommenting(true);
    try {
      await postComment(post._id, trimmed);
      setCommentText('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to post comment.');
    } finally {
      setIsCommenting(false);
    }
  };

  return (
    <article className={`post-card ${isDeleting ? 'post-card--deleting' : ''}`}>
      {isEditing ? (
        <div className="post-edit">
          <textarea
            className="post-edit-input"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            maxLength={500}
            autoFocus
            disabled={isSaving}
          />
          <div className="post-edit-footer">
            <span className="char-count">{editContent.length}/500</span>
            {error && <span className="post-error">{error}</span>}
            <div className="post-edit-actions">
              <button
                className="btn-cancel"
                onClick={handleCancelEdit}
                disabled={isSaving}
              >
                Cancel
              </button>
              <button
                className="btn-save"
                onClick={handleSaveEdit}
                disabled={isSaving || !editContent.trim()}
              >
                {isSaving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="post-header">
            <Link to={`/profile/${post.authorId}`} className="post-author-info" style={{ textDecoration: 'none' }}>
              <div className="post-avatar">
                {(post.author || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="post-meta-data">
                <span className="post-author">{post.author || 'Anonymous'}</span>
                <time className="post-time" title={new Date(post.createdAt).toLocaleString()}>
                  {formatDate(post.createdAt)}
                  {post.updatedAt !== post.createdAt && <span className="post-edited"> · edited</span>}
                </time>
              </div>
            </Link>
            
            {(post.isOwner || (user && user._id === post.authorId)) && (
              <div className="post-actions">
                <button className="btn-action btn-action--edit" onClick={handleEdit}>
                  Edit
                </button>
                <button
                  className="btn-action btn-action--delete"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? '…' : 'Delete'}
                </button>
              </div>
            )}
          </div>

          <div className="post-body">
            <p className="post-content">{post.content}</p>
          </div>

          <div className="post-footer">
            <button 
              className={`post-interaction-btn ${isLiked ? 'liked' : ''}`} 
              onClick={handleLike}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill={isLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.84-8.84 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
              {post.likes?.length > 0 ? `${post.likes.length} ` : ''} Like{post.likes?.length !== 1 ? 's' : ''}
            </button>
            <button 
              className={`post-interaction-btn ${showComments ? 'active' : ''}`}
              onClick={() => setShowComments(!showComments)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
              </svg>
              {post.comments?.length > 0 ? `${post.comments.length} ` : ''} Comment{post.comments?.length !== 1 ? 's' : ''}
            </button>
          </div>

          {showComments && (
            <div className="comments-section">
              <form className="comment-form" onSubmit={handleAddComment}>
                <div className="post-avatar comment-avatar">
                  {(user?.name || 'U').charAt(0).toUpperCase()}
                </div>
                <input 
                  type="text" 
                  className="comment-input" 
                  placeholder="Write a comment..." 
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  disabled={isCommenting}
                />
                <button 
                  type="submit" 
                  className="comment-submit-btn"
                  disabled={isCommenting || !commentText.trim()}
                >
                  Post
                </button>
              </form>

              {post.comments?.length > 0 && (
                <div className="comments-list">
                  {post.comments.map((comment) => (
                    <div key={comment._id} className="comment-item">
                      <div className="post-avatar comment-avatar-small">
                        {(comment.author || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div className="comment-content-box">
                        <div className="comment-author-name">
                          <Link to={`/profile/${comment.authorId}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                            {comment.author}
                          </Link>
                          <span className="comment-time">{formatDate(comment.createdAt)}</span>
                        </div>
                        <p className="comment-text">{comment.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </article>
  );
};

export default PostCard;
