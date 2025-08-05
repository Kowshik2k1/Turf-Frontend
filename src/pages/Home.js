import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { turfAPI } from '../utils/api';
import { FaSearch, FaMapMarkerAlt, FaStar, FaCheckCircle, FaUsers, FaAward } from 'react-icons/fa';
import toast from 'react-hot-toast';
import './Home.css';

const Home = () => {
  const [featuredTurfs, setFeaturedTurfs] = useState([]);
  const [searchData, setSearchData] = useState({
    location: '',
    date: '',
    time: '',
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchFeaturedTurfs();
  }, []);

  const fetchFeaturedTurfs = async () => {
    try {
      const response = await turfAPI.getFeatured();
      setFeaturedTurfs(response.data);
    } catch (error) {
      console.error('Error fetching featured turfs:', error);
      toast.error('Failed to load featured turfs');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const queryParams = new URLSearchParams();
    
    if (searchData.location) queryParams.append('city', searchData.location);
    
    navigate(`/turfs?${queryParams.toString()}`);
  };

  const handleInputChange = (e) => {
    setSearchData({
      ...searchData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-background">
          <div className="hero-overlay"></div>
        </div>
        <div className="hero-content">
          <div className="container">
            <div className="hero-text">
              <h1 className="hero-title">
                Book Your Perfect
                <span className="highlight"> Sports Turf</span>
              </h1>
              <p className="hero-subtitle">
                Discover and book premium sports facilities near you. From football pitches to 
                tennis courts, find the perfect venue for your game.
              </p>
            </div>
            
            <div className="search-card">
              <form onSubmit={handleSearch} className="search-form">
                <div className="search-field">
                  <FaMapMarkerAlt className="search-icon" />
                  <input
                    type="text"
                    name="location"
                    placeholder="Location"
                    value={searchData.location}
                    onChange={handleInputChange}
                    className="search-input"
                  />
                </div>
                
                <div className="search-field">
                  <input
                    type="date"
                    name="date"
                    value={searchData.date}
                    onChange={handleInputChange}
                    className="search-input"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                
                <div className="search-field">
                  <input
                    type="time"
                    name="time"
                    value={searchData.time}
                    onChange={handleInputChange}
                    className="search-input"
                  />
                </div>
                
                <button type="submit" className="search-btn">
                  <FaSearch />
                  Search Turfs
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Turfs Section */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Featured Sports Turfs</h2>
            <p className="section-subtitle">
              Explore our top-rated venues across different sports
            </p>
          </div>

          {loading ? (
            <div className="loading-grid">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="turf-card-skeleton"></div>
              ))}
            </div>
          ) : (
            <div className="turfs-grid">
              {featuredTurfs.map(turf => (
                <div key={turf._id} className="turf-card">
                  <div className="turf-image">
                    <img 
                      src={turf.images[0] || '/default-turf.jpg'} 
                      alt={turf.name}
                      onError={(e) => {e.target.src = '/default-turf.jpg'}}
                    />
                    <div className="turf-badge">
                      <span className="category-badge">{turf.category}</span>
                    </div>
                  </div>
                  
                  <div className="turf-content">
                    <h3 className="turf-name">{turf.name}</h3>
                    <div className="turf-location">
                      <FaMapMarkerAlt />
                      <span>{turf.location.city}, {turf.location.state}</span>
                    </div>
                    
                    <div className="turf-rating">
                      <FaStar className="star-icon" />
                      <span>{turf.rating.average || 0}</span>
                      <span className="review-count">({turf.rating.count} reviews)</span>
                    </div>
                    
                    <div className="turf-price">
                      <span className="price">₹{turf.pricing.hourly}</span>
                      <span className="price-unit">per hour</span>
                    </div>
                    
                    <Link to={`/turfs/${turf._id}`} className="btn btn-primary btn-full">
                      Book Now
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="view-all-container">
            <Link to="/turfs" className="btn btn-outline">
              View All Turfs
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose TurfBook Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Why Choose TurfBook?</h2>
          </div>
          
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <FaSearch />
              </div>
              <h3>Easy Search & Book</h3>
              <p>Find and book your local sports venue in just a few clicks. Filter by location, sport, and availability.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <FaAward />
              </div>
              <h3>Premium Quality</h3>
              <p>All our partner venues are verified and maintained to the highest standards for your best experience.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <FaUsers />
              </div>
              <h3>Community Driven</h3>
              <p>Join a community of sports enthusiasts. Read reviews, share experiences, and discover new venues.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Play?</h2>
            <p>Join thousands of players who have found their perfect game with TurfBook.</p>
            <div className="cta-buttons">
              <Link to="/register" className="btn btn-primary btn-large">
                Get Started Free
              </Link>
              <Link to="/turfs" className="btn btn-outline btn-large">
                Browse Turfs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;