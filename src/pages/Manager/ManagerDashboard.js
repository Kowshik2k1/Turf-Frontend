import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import {
  FaBuilding, 
  FaCalendarCheck, 
  FaClock,
  FaRupeeSign,
  FaCheck,
  FaTimes,
  FaCalendarAlt
} from 'react-icons/fa';
import {api} from '../../utils/api';
import toast from 'react-hot-toast';
import Modal from 'react-modal';

const ManagerDashboard = () => {
  const location = useLocation();
  const [stats, setStats] = useState({});
  const [turfs, setTurfs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [todaySchedule, setTodaySchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [cancelModal, setCancelModal] = useState({ isOpen: false, booking: null });
  const [cancellationReason, setCancellationReason] = useState('');

  useEffect(() => {
    const path = location.pathname.split('/').pop();
    setActiveTab(path === 'manager' ? 'dashboard' : path);
    
    fetchDashboardData();
  }, [location]);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, turfsRes, bookingsRes, scheduleRes] = await Promise.all([
        api.get('/manager/dashboard/stats'),
        api.get('/manager/turfs'),
        api.get('/manager/bookings'),
        api.get('/manager/schedule/today')
      ]);

      setStats(statsRes.data);
      setTurfs(turfsRes.data || []);
      setBookings(bookingsRes.data.bookings || []);
      setTodaySchedule(scheduleRes.data || []);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmBooking = async (bookingId) => {
    try {
      await api.patch(`/manager/bookings/${bookingId}/confirm`);
      toast.success('Booking confirmed successfully');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to confirm booking');
    }
  };

  const handleCancelBooking = async () => {
    try {
      await api.patch(`/manager/bookings/${cancelModal.booking._id}/cancel`, {
        cancellationReason
      });
      toast.success('Booking cancelled successfully');
      setCancelModal({ isOpen: false, booking: null });
      setCancellationReason('');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to cancel booking');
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

  const DashboardOverview = () => (
    <div className="manager-overview">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <FaBuilding />
          </div>
          <div className="stat-info">
            <h3>{stats.totalTurfs || 0}</h3>
            <p>Managed Turfs</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FaCalendarCheck />
          </div>
          <div className="stat-info">
            <h3>{stats.totalBookings || 0}</h3>
            <p>Total Bookings</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FaClock />
          </div>
          <div className="stat-info">
            <h3>{stats.todayBookings || 0}</h3>
            <p>Today's Bookings</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FaRupeeSign />
          </div>
          <div className="stat-info">
            <h3>₹{stats.totalRevenue || 0}</h3>
            <p>Total Revenue</p>
          </div>
        </div>
      </div>

      <div className="today-schedule">
        <h3>Today's Schedule</h3>
        {todaySchedule.length === 0 ? (
          <p className="no-schedule">No bookings scheduled for today</p>
        ) : (
          <div className="schedule-list">
            {todaySchedule.map(booking => (
              <div key={booking._id} className="schedule-item">
                <div className="schedule-time">
                  <FaClock />
                  <span>{booking.timeSlot.start} - {booking.timeSlot.end}</span>
                </div>
                <div className="schedule-details">
                  <h4>{booking.turf.name}</h4>
                  <p>{booking.user.name} - {booking.user.phone}</p>
                </div>
                <div className="schedule-status">
                  {getStatusBadge(booking.status)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const TurfsManagement = () => (
    <div className="turfs-management">
      <h2>My Turfs</h2>
      <div className="turfs-grid">
        {turfs.map(turf => (
          <div key={turf._id} className="turf-card">
            <div className="turf-image">
              <img 
                src={turf.images?.[0] || '/api/placeholder/300/200'} 
                alt={turf.name}
                onError={(e) => {
                  e.target.src = '/api/placeholder/300/200';
                }}
              />
            </div>
            <div className="turf-info">
              <h3>{turf.name}</h3>
              <p className="turf-location">{turf.location.city}</p>
              <div className="turf-details">
                <span className="turf-category">{turf.category}</span>
                <span className="turf-price">₹{turf.pricing.hourly}/hr</span>
              </div>
              <div className="turf-stats">
                <span>Rating: {turf.rating.average || 0}/5</span>
                <span>Reviews: {turf.rating.count || 0}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const BookingsManagement = () => (
    <div className="bookings-management">
      <div className="section-header">
        <h2>Bookings Management</h2>
        <div className="date-filter">
          <FaCalendarAlt />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      <div className="bookings-table">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Turf</th>
              <th>Date</th>
              <th>Time</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map(booking => (
              <tr key={booking._id}>
                <td>
                  <div className="user-info">
                    <strong>{booking.user.name}</strong>
                    <br />
                    <small>{booking.user.phone}</small>
                  </div>
                </td>
                <td>{booking.turf.name}</td>
                <td>{new Date(booking.date).toLocaleDateString()}</td>
                <td>{booking.timeSlot.start} - {booking.timeSlot.end}</td>
                <td>₹{booking.totalAmount}</td>
                <td>{getStatusBadge(booking.status)}</td>
                <td>
                  <div className="action-buttons">
                    {booking.status === 'pending' && (
                      <>
                        <button 
                          className="btn btn-sm btn-success"
                          onClick={() => handleConfirmBooking(booking._id)}
                        >
                          <FaCheck />
                          Confirm
                        </button>
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => setCancelModal({ isOpen: true, booking })}
                        >
                          <FaTimes />
                          Cancel
                        </button>
                      </>
                    )}
                    {booking.status === 'confirmed' && (
                      <button 
                        className="btn btn-sm btn-danger"
                        onClick={() => setCancelModal({ isOpen: true, booking })}
                      >
                        <FaTimes />
                        Cancel
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="manager-dashboard">
      <div className="dashboard-sidebar">
        <div className="sidebar-header">
          <h3>Manager Panel</h3>
        </div>
        <nav className="sidebar-nav">
          <Link 
            to="/manager" 
            className={activeTab === 'dashboard' ? 'active' : ''}
          >
            Dashboard
          </Link>
          <Link 
            to="/manager/turfs" 
            className={activeTab === 'turfs' ? 'active' : ''}
          >
            <FaBuilding />
            My Turfs
          </Link>
          <Link 
            to="/manager/bookings" 
            className={activeTab === 'bookings' ? 'active' : ''}
          >
            <FaCalendarCheck />
            Bookings
          </Link>
        </nav>
      </div>

      <div className="dashboard-content">
        <Routes>
          <Route path="/" element={<DashboardOverview />} />
          <Route path="/turfs" element={<TurfsManagement />} />
          <Route path="/bookings" element={<BookingsManagement />} />
        </Routes>
      </div>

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
              <p><strong>User:</strong> {cancelModal.booking.user?.name}</p>
              <p><strong>Turf:</strong> {cancelModal.booking.turf?.name}</p>
              <p><strong>Date:</strong> {new Date(cancelModal.booking.date).toLocaleDateString()}</p>
              <p><strong>Time:</strong> {cancelModal.booking.timeSlot?.start} - {cancelModal.booking.timeSlot?.end}</p>
              <p><strong>Amount:</strong> ₹{cancelModal.booking.totalAmount}</p>
            </div>
          )}
          
          <div className="form-group">
            <label>Reason for cancellation:</label>
            <textarea
              value={cancellationReason}
              onChange={(e) => setCancellationReason(e.target.value)}
              placeholder="Please provide a reason for cancellation..."
              rows={3}
              required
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
            disabled={!cancellationReason.trim()}
          >
            Cancel Booking
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default ManagerDashboard;