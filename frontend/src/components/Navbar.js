import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePosts } from '../context/PostContext';
import './Navbar.css';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { clearPosts } = usePosts();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    clearPosts();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to={isAuthenticated ? '/feed' : '/'} className="navbar-brand">
          <span className="brand-dot" />
          PostFlow
        </Link>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <>
              <Link to={`/profile/${user?._id}`} className="navbar-user" style={{ textDecoration: 'none' }}>
                <span className="user-dot" />
                {user?.name}
              </Link>
              <button className="btn-logout" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-nav-ghost">
                Log in
              </Link>
              <Link to="/signup" className="btn-nav-solid">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
