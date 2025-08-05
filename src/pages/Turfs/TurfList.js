import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { turfAPI } from '../../utils/api';
import { FaSearch, FaMapMarkerAlt, FaStar, FaFilter, FaTimes } from 'react-icons/fa';
import toast from 'react-hot-toast';
import './TurfList.css';

const TurfList = () => {
  const [turfs, setTurfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    city: searchParams.get('city') || '',
    sport: searchParams.get('sport') || '',
    sortBy: searchParams.get('sortBy') || 'latest',
    page: parseInt(searchParams.get('page')) || 1
  });

  const sports = ['Football', 'Cricket', 'Tennis', 'Basketball', 'Badminton', 'Multi-sport'];
  const sortOptions = [
    { value: 'latest', label: 'Latest' },
    { value: 'price_low', label: 'Price: Low to High' },
    { value: 'price_high', label: 'Price: High to Low' },
    { value: 'rating', label: 'Highest Rated' }
  ];

  useEffect(() => {
    fetchTurfs();
  }, [filters]);

  useEffect(() => {
    // Update URL params when filters change
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    setSearchParams(params);
  }, [filters, setSearchParams]);

  const fetchTurfs = async () => {
    setLoading(true);
    try {
      const response = await turfAPI.getAll(filters);
      setTurfs(response.data.turfs);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching turfs:', error);
      toast.error('Failed to load turfs');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1 // Reset to first page when filters change
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    handleFilterChange('search', filters.search);
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      city: '',
      sport: '',
      sortBy: 'latest',
      page: 1
    });
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="turf-list-page">
      <div className="container">
        {/* Search and Filter Header */}
        <div className="search-filter-section">
          <div className="search-header">
            <h1>Find Your Perfect Turf</h1>
            <p>Browse and book from our collection of premium sports facilities</p>
          </div>

          <div className="search-controls">
            <form onSubmit={handleSearch} className="search-form">
              <div className="search-input-group">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Search turfs, locations, sports..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </form>

            <button 
              className="filter-toggle"
              onClick={() => setShowFilters(!showFilters)}
            >
              <FaFilter />
              Filters
              {(filters.city || filters.sport || filters.sortBy !== 'latest') && (
                <span className="filter-indicator"></span>
              )}
            </button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="filters-panel">
              <div className="filters-header">
                <h3>Filters</h3>
                <button onClick={() => setShowFilters(false)}>
                  <FaTimes />
                </button>
              </div>

              <div className="filters-content">
                <div className="filter-group">
                  <label>Location</label>
                  <input
                    type="text"
                    placeholder="Enter city"
                    value={filters.city}
                    onChange={(e) => handleFilterChange('city', e.target.value)}
                  />
                </div>

                <div className="filter-group">
                  <label>Sport</label>
                  <select
                    value={filters.sport}
                    onChange={(e) => handleFilterChange('sport', e.target.value)}
                  >
                    <option value="">All Sports</option>
                    {sports.map(sport => (
                      <option key={sport} value={sport}>{sport}</option>
                    ))}
                  </select>
                </div>

                <div className="filter-group">
                  <label>Sort By</label>
                  <select
                    value={filters.sortBy}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  >
                    {sortOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="filter-actions">
                  <button onClick={clearFilters} className="btn btn-outline">
                    Clear All
                  </button>
                  <button onClick={() => setShowFilters(false)} className="btn btn-primary">
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results Section */}
        <div className="results-section">
          {/* Results Info */}
          <div className="results-info">
            <span className="results-count">
              {pagination.total || 0} turfs found
            </span>
            {(filters.search || filters.city || filters.sport) && (
              <div className="active-filters">
                {filters.search && (
                  <span className="filter-tag">
                    Search: "{filters.search}"
                    <button onClick={() => handleFilterChange('search', '')}>
                      <FaTimes />
                    </button>
                  </span>
                )}
                {filters.city && (
                  <span className="filter-tag">
                    City: {filters.city}
                    <button onClick={() => handleFilterChange('city', '')}>
                      <FaTimes />
                    </button>
                  </span>
                )}
                {filters.sport && (
                  <span className="filter-tag">
                    Sport: {filters.sport}
                    <button onClick={() => handleFilterChange('sport', '')}>
                      <FaTimes />
                    </button>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Turfs Grid */}
          {loading ? (
            <div className="loading-grid">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <div key={i} className="turf-card-skeleton"></div>
              ))}
            </div>
          ) : turfs.length === 0 ? (
            <div className="no-results">
              <h3>No turfs found</h3>
              <p>Try adjusting your search criteria or filters</p>
              <button onClick={clearFilters} className="btn btn-primary">
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="turfs-grid">
              {turfs.map(turf => (
                <div key={turf._id} className="turf-card">
                  <div className="turf-image">
                    <img 
                      src={turf.images[0] || '/default-turf.jpg'} 
                      alt={turf.name}
                      onError={(e) => {e.target.src = '/default-turf.jpg'}}
                    />
                    <div className="turf-badges">
                      <span className="category-badge">{turf.category}</span>
                      {turf.rating.average >= 4.5 && (
                        <span className="featured-badge">Top Rated</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="turf-content">
                    <h3 className="turf-name">{turf.name}</h3>
                    
                    <div className="turf-location">
                      <FaMapMarkerAlt />
                      <span>{turf.location.city}, {turf.location.state}</span>
                    </div>
                    
                    <div className="turf-sports">
                      {turf.sports.slice(0, 3).map(sport => (
                        <span key={sport} className="sport-tag">{sport}</span>
                      ))}
                      {turf.sports.length > 3 && (
                        <span className="sport-tag">+{turf.sports.length - 3} more</span>
                      )}
                    </div>
                    
                    <div className="turf-rating">
                      <FaStar className="star-icon" />
                      <span>{turf.rating.average || 0}</span>
                      <span className="review-count">({turf.rating.count} reviews)</span>
                    </div>
                    
                    <div className="turf-footer">
                      <div className="turf-price">
                        <span className="price">₹{turf.pricing.hourly}</span>
                        <span className="price-unit">per hour</span>
                      </div>
                      
                      <Link to={`/turfs/${turf._id}`} className="btn btn-primary">
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="pagination">
              <button 
                onClick={() => handlePageChange(pagination.current - 1)}
                disabled={pagination.current === 1}
                className="btn btn-outline"
              >
                Previous
              </button>
              
              <div className="page-numbers">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`page-btn ${page === pagination.current ? 'active' : ''}`}
                  >
                    {page}
                  </button>
                ))}
              </div>
              
              <button 
                onClick={() => handlePageChange(pagination.current + 1)}
                disabled={pagination.current === pagination.pages}
                className="btn btn-outline"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TurfList;