import React, { useEffect } from 'react';
import { usePosts } from '../context/PostContext';
import { useAuth } from '../context/AuthContext';
import PostForm from '../components/PostForm';
import PostCard from '../components/PostCard';
import ProfileCard from '../components/ProfileCard';
import Spinner from '../components/Spinner';
import styles from './FeedPage.module.css';

const FeedPage = () => {
  const { posts, loading, error, loadPosts } = usePosts();

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <ProfileCard />
        </aside>

        <main className={styles.content}>
          <div className={styles.heading}>
            <h1 className={styles.title}>Feed</h1>
            <p className={styles.meta}>
              {posts.length} {posts.length === 1 ? 'post' : 'posts'}
            </p>
          </div>

          <PostForm />

          {loading && <Spinner text="Loading posts…" />}

          {error && (
            <div className={styles.errorBox}>
              {error}
              <button onClick={loadPosts} className={styles.retryBtn}>Retry</button>
            </div>
          )}

          {!loading && !error && posts.length === 0 && (
            <div className={styles.empty}>
              <p>No posts yet.</p>
              <p className={styles.emptySub}>Be the first to write something.</p>
            </div>
          )}

          <div className={styles.feed}>
            {posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default FeedPage;
