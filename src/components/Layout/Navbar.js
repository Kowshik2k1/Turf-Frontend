import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { FaSun, FaMoon, FaBars, FaTimes, FaUser, FaSignOutAlt } from 'react-icons/fa';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setIsProfileDropdownOpen(false);
    navigate('/');
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const getDashboardLink = () => {
    if (user?.role === 'admin') return '/admin';
    if (user?.role === 'manager') return '/manager';
    return '/profile';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-icon">🏟️</span>
          TurfBook
        </Link>

        <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
          <Link to="/" className="navbar-item" onClick={closeMenu}>
            Home
          </Link>
          <Link to="/turfs" className="navbar-item" onClick={closeMenu}>
            Find Turfs
          </Link>
          {user && (
            <Link to="/my-bookings" className="navbar-item" onClick={closeMenu}>
              My Bookings
            </Link>
          )}
        </div>

        <div className="navbar-actions">
          <button 
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {isDark ? <FaSun /> : <FaMoon />}
          </button>

          {user ? (
            <div className="profile-dropdown">
              <button 
                className="profile-button"
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
              >
                <FaUser />
                <span className="profile-name">{user.name}</span>
              </button>
              
              {isProfileDropdownOpen && (
                <div className="dropdown-menu">
                  <Link 
                    to={getDashboardLink()} 
                    className="dropdown-item"
                    onClick={() => setIsProfileDropdownOpen(false)}
                  >
                    <FaUser />
                    {user.role === 'admin' ? 'Admin Dashboard' : 
                     user.role === 'manager' ? 'Manager Dashboard' : 'Profile'}
                  </Link>
                  <button 
                    className="dropdown-item logout-btn"
                    onClick={handleLogout}
                  >
                    <FaSignOutAlt />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline" onClick={closeMenu}>
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary" onClick={closeMenu}>
                Sign Up
              </Link>
            </div>
          )}

          <button 
            className="menu-toggle"
            onClick={toggleMenu}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;