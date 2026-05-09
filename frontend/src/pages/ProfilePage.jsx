import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchUserProfile, toggleFollow } from '../api/userApi';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import styles from './ProfilePage.module.css';

const ProfilePage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      try {
        const res = await fetchUserProfile(id);
        setProfile(res.data.user);
        setPosts(res.data.posts);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [id]);

  const handleFollowToggle = async () => {
    try {
      const res = await toggleFollow(id);
      setProfile((prev) => ({
        ...prev,
        followers: res.data.followers,
        following: res.data.following
      }));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle follow');
    }
  };

  if (loading) return <div className={styles.loading}>Loading profile...</div>;
  if (error) return <div className={styles.loading}>{error}</div>;
  if (!profile) return null;

  const isCurrentUser = user && user._id === profile._id;
  const isFollowing = profile.followers.includes(user?._id);

  return (
    <div className={styles.profileContainer}>
      <div className={styles.profileHeader}>
        <div className={styles.profileAvatar}>
          {profile.name.charAt(0).toUpperCase()}
        </div>
        <div className={styles.profileInfo}>
          <h1 className={styles.profileName}>{profile.name}</h1>
          <div className={styles.profileStats}>
            <div className={styles.statItem}>
              <span className={styles.statValue}>{profile.followers?.length || 0}</span>
              <span className={styles.statLabel}>Followers</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statValue}>{profile.following?.length || 0}</span>
              <span className={styles.statLabel}>Following</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statValue}>{posts.length}</span>
              <span className={styles.statLabel}>Posts</span>
            </div>
          </div>
          {!isCurrentUser && (
            <button 
              className={`${styles.followBtn} ${isFollowing ? styles.following : ''}`}
              onClick={handleFollowToggle}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
        </div>
      </div>

      <div className={styles.postsSection}>
        {posts.length > 0 ? (
          posts.map(post => <PostCard key={post._id} post={post} />)
        ) : (
          <div className={styles.noPosts}>No posts yet.</div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
