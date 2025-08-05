import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { turfAPI, reviewAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { FaMapMarkerAlt, FaStar, FaClock, FaRupeeSign, FaPhone, FaEnvelope } from 'react-icons/fa';
import toast from 'react-hot-toast';

const TurfDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [turf, setTurf] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    fetchTurfDetails();
  }, [id]);

  const fetchTurfDetails = async () => {
    try {
      const response = await turfAPI.getById(id);
      setTurf(response.data.turf);
      setReviews(response.data.reviews || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching turf details:', error);
      toast.error('Failed to load turf details');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="turf-detail-page">
        <div className="container">
          <div className="loading">Loading turf details...</div>
        </div>
      </div>
    );
  }

  if (!turf) {
    return (
      <div className="turf-detail-page">
        <div className="container">
          <div className="not-found">Turf not found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="turf-detail-page">
      <div className="container">
        <div className="turf-detail-content">
          {/* Image Gallery */}
          <div className="image-gallery">
            <div className="main-image">
              <img 
                src={turf.images[selectedImage] || '/default-turf.jpg'} 
                alt={turf.name}
                onError={(e) => {e.target.src = '/default-turf.jpg'}}
              />
            </div>
            {turf.images.length > 1 && (
              <div className="image-thumbnails">
                {turf.images.map((image, index) => (
                  <img
                    key={index}
                    src={image}
                    alt={`${turf.name} ${index + 1}`}
                    className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                    onClick={() => setSelectedImage(index)}
                    onError={(e) => {e.target.src = '/default-turf.jpg'}}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Turf Information */}
          <div className="turf-info">
            <div className="turf-header">
              <span className="category-badge">{turf.category}</span>
              <h1 className="turf-name">{turf.name}</h1>
              <div className="turf-location">
                <FaMapMarkerAlt />
                <span>{turf.location.address}, {turf.location.city}, {turf.location.state}</span>
              </div>
              <div className="turf-rating">
                <FaStar className="star-icon" />
                <span className="rating-value">{turf.rating.average || 0}</span>
                <span className="review-count">({turf.rating.count} reviews)</span>
              </div>
            </div>

            <div className="turf-description">
              <h3>About This Turf</h3>
              <p>{turf.description}</p>
            </div>

            <div className="turf-details">
              <div className="detail-section">
                <h3>Available Sports</h3>
                <div className="sports-list">
                  {turf.sports.map(sport => (
                    <span key={sport} className="sport-tag">{sport}</span>
                  ))}
                </div>
              </div>

              <div className="detail-section">
                <h3>Amenities</h3>
                <div className="amenities-list">
                  {turf.amenities.map(amenity => (
                    <span key={amenity} className="amenity-tag">{amenity}</span>
                  ))}
                </div>
              </div>

              <div className="detail-section">
                <h3>Operating Hours</h3>
                <div className="hours-info">
                  <FaClock />
                  <span>{turf.availability.hours.start} - {turf.availability.hours.end}</span>
                </div>
              </div>

              <div className="detail-section">
                <h3>Pricing</h3>
                <div className="pricing-info">
                  <div className="price-item">
                    <FaRupeeSign />
                    <span>{turf.pricing.hourly} per hour</span>
                  </div>
                  {turf.pricing.sessionBased > 0 && (
                    <div className="price-item">
                      <FaRupeeSign />
                      <span>{turf.pricing.sessionBased} per session</span>
                    </div>
                  )}
                </div>
              </div>

              {turf.manager && (
                <div className="detail-section">
                  <h3>Contact Manager</h3>
                  <div className="manager-info">
                    <div className="manager-detail">
                      <strong>{turf.manager.name}</strong>
                    </div>
                    {turf.manager.email && (
                      <div className="manager-contact">
                        <FaEnvelope />
                        <span>{turf.manager.email}</span>
                      </div>
                    )}
                    {turf.manager.phone && (
                      <div className="manager-contact">
                        <FaPhone />
                        <span>{turf.manager.phone}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="booking-action">
              {user ? (
                <Link to={`/booking/${turf._id}`} className="btn btn-primary btn-large btn-full">
                  Book This Turf
                </Link>
              ) : (
                <Link to="/login" className="btn btn-primary btn-large btn-full">
                  Login to Book
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="reviews-section">
          <h2>Reviews & Ratings</h2>
          {reviews.length > 0 ? (
            <div className="reviews-list">
              {reviews.map(review => (
                <div key={review._id} className="review-card">
                  <div className="review-header">
                    <div className="reviewer-info">
                      <strong>{review.user.name}</strong>
                      <div className="review-rating">
                        {[...Array(5)].map((_, i) => (
                          <FaStar 
                            key={i} 
                            className={`star ${i < review.rating ? 'filled' : ''}`} 
                          />
                        ))}
                      </div>
                    </div>
                    <span className="review-date">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="review-comment">{review.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-reviews">No reviews yet. Be the first to review this turf!</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TurfDetail;