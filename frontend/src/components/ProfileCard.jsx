import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updatePassword as updatePasswordApi } from '../api/authApi';
import styles from './ProfileCard.module.css';

const ProfileCard = () => {
  const { user } = useAuth();
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!passwords.currentPassword || !passwords.newPassword) {
      return setMessage({ type: 'error', text: 'Please fill all fields' });
    }
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      await updatePasswordApi(passwords);
      setMessage({ type: 'success', text: 'Password updated successfully!' });
      setPasswords({ currentPassword: '', newPassword: '' });
      setTimeout(() => setShowPasswordForm(false), 2000);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Update failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.profileInfo}>
        <div className={styles.avatar}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <h3 className={styles.name}>{user?.name}</h3>
        <p className={styles.email}>{user?.email}</p>
      </div>

      <div className={styles.divider} />

      {!showPasswordForm ? (
        <button 
          className={styles.toggleBtn} 
          onClick={() => setShowPasswordForm(true)}
        >
          Change Password
        </button>
      ) : (
        <form onSubmit={handleSubmit} className={styles.form}>
          <h4 className={styles.formTitle}>Update Password</h4>
          
          {message.text && (
            <div className={`${styles.message} ${styles[message.type]}`}>
              {message.text}
            </div>
          )}

          <div className={styles.field}>
            <input
              type="password"
              name="currentPassword"
              placeholder="Current Password"
              value={passwords.currentPassword}
              onChange={handlePasswordChange}
              className={styles.input}
              disabled={loading}
            />
          </div>

          <div className={styles.field}>
            <input
              type="password"
              name="newPassword"
              placeholder="New Password"
              value={passwords.newPassword}
              onChange={handlePasswordChange}
              className={styles.input}
              disabled={loading}
            />
          </div>

          <div className={styles.actions}>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? 'Updating...' : 'Update'}
            </button>
            <button 
              type="button" 
              className={styles.cancelBtn} 
              onClick={() => { setShowPasswordForm(false); setMessage({type:'', text:''}); }}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ProfileCard;
