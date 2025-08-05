import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaRupeeSign, FaTimes, FaEdit } from 'react-icons/fa';
import {api} from '../../utils/api';
import toast from 'react-hot-toast';
import Modal from 'react-modal';

Modal.setAppElement('#root');

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [cancelModal, setCancelModal] = useState({ isOpen: false, booking: null });
  const [rescheduleModal, setRescheduleModal] = useState({ isOpen: false, booking: null });
  const [cancellationReason, setCancellationReason] = useState('');

  useEffect(() => {
    fetchBookings();
  }, [filter]);

  const fetchBookings = async () => {
    try {
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const response = await api.get(`/bookings/my-bookings${params}`);
      setBookings(response.data.bookings);
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    try {
      await api.patch(`/bookings/${cancelModal.booking._id}/cancel`, {
        cancellationReason
      });
      
      toast.success('Booking cancelled successfully');
      setCancelModal({ isOpen: false, booking: null });
      setCancellationReason('');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      pending: 'status-pending',
      confirmed: 'status-confirmed',
      cancelled: 'status-cancelled',
      completed: 'status-completed'
    };

    return (
      <span className={`status-badge ${statusClasses[status]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const canCancelBooking = (booking) => {
    if (booking.status !== 'confirmed' && booking.status !== 'pending') return false;
    
    const bookingDateTime = new Date(`${booking.date.split('T')[0]} ${booking.timeSlot.start}`);
    const now = new Date();
    const hoursUntilBooking = (bookingDateTime - now) / (1000 * 60 * 60);
    
    return hoursUntilBooking >= 2;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return <div className="loading">Loading your bookings...</div>;
  }

  return (
    <div className="my-bookings">
      <div className="container">
        <div className="bookings-header">
          <h1>My Bookings</h1>
          <div className="filter-tabs">
            <button 
              className={filter === 'all' ? 'active' : ''}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button 
              className={filter === 'pending' ? 'active' : ''}
              onClick={() => setFilter('pending')}
            >
              Pending
            </button>
            <button 
              className={filter === 'confirmed' ? 'active' : ''}
              onClick={() => setFilter('confirmed')}
            >
              Confirmed
            </button>
            <button 
              className={filter === 'completed' ? 'active' : ''}
              onClick={() => setFilter('completed')}
            >
              Completed
            </button>
            <button 
              className={filter === 'cancelled' ? 'active' : ''}
              onClick={() => setFilter('cancelled')}
            >
              Cancelled
            </button>
          </div>
        </div>

        {bookings.length === 0 ? (
          <div className="no-bookings">
            <h3>No bookings found</h3>
            <p>You haven't made any bookings yet.</p>
            <Link to="/turfs" className="btn btn-primary">
              Browse Turfs
            </Link>
          </div>
        ) : (
          <div className="bookings-list">
            {bookings.map(booking => (
              <div key={booking._id} className="booking-card">
                <div className="booking-image">
                  <img 
                    src={booking.turf.images?.[0] || '/api/placeholder/200/150'} 
                    alt={booking.turf.name}
                    onError={(e) => {
                      e.target.src = '/api/placeholder/200/150';
                    }}
                  />
                  <div className="booking-category">{booking.turf.category}</div>
                </div>

                <div className="booking-details">
                  <div className="booking-main-info">
                    <h3>{booking.turf.name}</h3>
                    <div className="booking-location">
                      <FaMapMarkerAlt />
                      <span>{booking.turf.location.city}</span>
                    </div>
                  </div>

                  <div className="booking-time-info">
                    <div className="booking-date">
                      <FaCalendarAlt />
                      <span>{formatDate(booking.date)}</span>
                    </div>
                    <div className="booking-time">
                      <FaClock />
                      <span>{booking.timeSlot.start} - {booking.timeSlot.end}</span>
                    </div>
                  </div>

                  <div className="booking-meta">
                    <div className="booking-amount">
                      <FaRupeeSign />
                      <span>₹{booking.totalAmount}</span>
                    </div>
                    {getStatusBadge(booking.status)}
                  </div>

                  {booking.status === 'cancelled' && booking.cancellationReason && (
                    <div className="cancellation-reason">
                      <strong>Cancellation Reason:</strong> {booking.cancellationReason}
                    </div>
                  )}
                </div>

                <div className="booking-actions">
                  <Link 
                    to={`/turfs/${booking.turf._id}`}
                    className="btn btn-outline btn-sm"
                  >
                    View Turf
                  </Link>
                  
                  {canCancelBooking(booking) && (
                    <button 
                      className="btn btn-danger btn-sm"
                      onClick={() => setCancelModal({ isOpen: true, booking })}
                    >
                      <FaTimes />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Cancel Booking Modal */}
        <Modal
          isOpen={cancelModal.isOpen}
          onRequestClose={() => setCancelModal({ isOpen: false, booking: null })}
          className="modal"
          overlayClassName="modal-overlay"
        >
          <div className="modal-header">
            <h3>Cancel Booking</h3>
            <button 
              className="modal-close"
              onClick={() => setCancelModal({ isOpen: false, booking: null })}
            >
              <FaTimes />
            </button>
          </div>
          
          <div className="modal-body">
            <p>Are you sure you want to cancel this booking?</p>
            {cancelModal.booking && (
              <div className="booking-summary">
                <p><strong>Turf:</strong> {cancelModal.booking.turf.name}</p>
                <p><strong>Date:</strong> {formatDate(cancelModal.booking.date)}</p>
                <p><strong>Time:</strong> {cancelModal.booking.timeSlot.start} - {cancelModal.booking.timeSlot.end}</p>
                <p><strong>Amount:</strong> ₹{cancelModal.booking.totalAmount}</p>
              </div>
            )}
            
            <div className="form-group">
              <label>Reason for cancellation (optional):</label>
              <textarea
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
                placeholder="Please provide a reason for cancellation..."
                rows={3}
              />
            </div>
          </div>
          
          <div className="modal-footer">
            <button 
              className="btn btn-outline"
              onClick={() => setCancelModal({ isOpen: false, booking: null })}
            >
              Keep Booking
            </button>
            <button 
              className="btn btn-danger"
              onClick={handleCancelBooking}
            >
              Cancel Booking
            </button>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default MyBookings;