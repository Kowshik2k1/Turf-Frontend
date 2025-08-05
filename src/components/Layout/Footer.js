import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <div className="footer-brand">
              <span className="brand-icon">🏟️</span>
              <span className="brand-name">TurfBook</span>
            </div>
            <p className="footer-description">
              The easiest way to discover and book premium sports facilities. 
              Play your favorite sport at top-quality venues.
            </p>
          </div>

          <div className="footer-section">
            <h3>Quick Links</h3>
            <ul className="footer-links">
              <li><Link to="/turfs">Find Turfs</Link></li>
              <li><Link to="/login">How it Works</Link></li>
              <li><Link to="/register">Contact</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h3>Account</h3>
            <ul className="footer-links">
              <li><Link to="/login">Log In</Link></li>
              <li><Link to="/register">Sign Up</Link></li>
              <li><Link to="/profile">Dashboard</Link></li>
              <li><Link to="/my-bookings">My Bookings</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h3>Support</h3>
            <ul className="footer-links">
              <li><a href="#help">Help Center</a></li>
              <li><a href="#contact">Contact Us</a></li>
              <li><a href="#terms">Terms of Service</a></li>
              <li><a href="#privacy">Privacy Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-copyright">
            <p>&copy; 2024 TurfBook. All rights reserved.</p>
          </div>
          <div className="footer-social">
            <p>Follow us on social media</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;