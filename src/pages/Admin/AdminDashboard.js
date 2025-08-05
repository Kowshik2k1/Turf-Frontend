import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  FaBuilding, 
  FaUsers, 
  FaCalendarCheck, 
  FaUserTie,
  FaPlus,
  FaRupeeSign,
  FaChartLine
} from 'react-icons/fa';
import {api} from '../../utils/api';
import toast from 'react-hot-toast';
import Modal from 'react-modal';

const AdminDashboard = () => {
  const location = useLocation();
  const [stats, setStats] = useState({});
  const [turfs, setTurfs] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showCreateTurfModal, setShowCreateTurfModal] = useState(false);
  const [showCreateManagerModal, setShowCreateManagerModal] = useState(false);
  const [turfForm, setTurfForm] = useState({
    name: '',
    description: '',
    location: {
      address: '',
      city: '',
      state: '',
      pincode: ''
    },
    sports: [],
    images: [],
    amenities: [],
    pricing: {
      hourly: 0
    },
    availability: {
      days: [],
      hours: {
        start: '06:00',
        end: '22:00'
      }
    },
    category: 'Football'
  });
  const [managerForm, setManagerForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: ''
  });

  useEffect(() => {
    const path = location.pathname.split('/').pop();
    setActiveTab(path === 'admin' ? 'dashboard' : path);
    
    fetchDashboardData();
  }, [location]);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, turfsRes, usersRes, bookingsRes] = await Promise.all([
        api.get('/admin/dashboard/stats'),
        api.get('/turfs'),
        api.get('/admin/users'),
        api.get('/admin/bookings')
      ]);

      setStats(statsRes.data);
      setTurfs(turfsRes.data.turfs || []);
      setUsers(usersRes.data.users || []);
      setBookings(bookingsRes.data.bookings || []);
      
      const managersRes = await api.get('/admin/users?role=manager');
      setManagers(managersRes.data.users || []);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTurf = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/turfs', turfForm);
      toast.success('Turf created successfully');
      setShowCreateTurfModal(false);
      fetchDashboardData();
      setTurfForm({
        name: '',
        description: '',
        location: { address: '', city: '', state: '', pincode: '' },
        sports: [],
        images: [],
        amenities: [],
        pricing: { hourly: 0 },
        availability: {
          days: [],
          hours: { start: '06:00', end: '22:00' }
        },
        category: 'Football'
      });
    } catch (error) {
      toast.error('Failed to create turf');
    }
  };

  const handleCreateManager = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/managers', managerForm);
      toast.success('Manager created successfully');
      setShowCreateManagerModal(false);
      fetchDashboardData();
      setManagerForm({ name: '', email: '', password: '', phone: '' });
    } catch (error) {
      toast.error('Failed to create manager');
    }
  };

  const handleAssignManager = async (turfId, managerId) => {
    try {
      await api.post(`/admin/turfs/${turfId}/assign-manager`, { managerId });
      toast.success('Manager assigned successfully');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to assign manager');
    }
  };

  const DashboardOverview = () => (
    <div className="dashboard-overview">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <FaBuilding />
          </div>
          <div className="stat-info">
            <h3>{stats.totalTurfs || 0}</h3>
            <p>Total Turfs</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FaUsers />
          </div>
          <div className="stat-info">
            <h3>{stats.totalUsers || 0}</h3>
            <p>Total Users</p>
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
            <FaRupeeSign />
          </div>
          <div className="stat-info">
            <h3>₹{stats.totalRevenue || 0}</h3>
            <p>Total Revenue</p>
          </div>
        </div>
      </div>

      <div className="dashboard-charts">
        <div className="chart-section">
          <h3>Recent Activity</h3>
          <div className="activity-list">
            <div className="activity-item">
              <span className="activity-type">Booking</span>
              <span className="activity-desc">New booking received</span>
              <span className="activity-time">2 hours ago</span>
            </div>
            <div className="activity-item">
              <span className="activity-type">Turf</span>
              <span className="activity-desc">New turf added</span>
              <span className="activity-time">5 hours ago</span>
            </div>
            <div className="activity-item">
              <span className="activity-type">User</span>
              <span className="activity-desc">New user registered</span>
              <span className="activity-time">1 day ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const TurfsManagement = () => (
    <div className="turfs-management">
      <div className="section-header">
        <h2>Turfs Management</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowCreateTurfModal(true)}
        >
          <FaPlus />
          Add New Turf
        </button>
      </div>

      <div className="turfs-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Location</th>
              <th>Category</th>
              <th>Price/Hour</th>
              <th>Manager</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {turfs.map(turf => (
              <tr key={turf._id}>
                <td>{turf.name}</td>
                <td>{turf.location.city}</td>
                <td>{turf.category}</td>
                <td>₹{turf.pricing.hourly}</td>
                <td>
                  {turf.manager ? (
                    <span>{turf.manager.name}</span>
                  ) : (
                    <select 
                      onChange={(e) => handleAssignManager(turf._id, e.target.value)}
                      defaultValue=""
                    >
                      <option value="">Select Manager</option>
                      {managers.map(manager => (
                        <option key={manager._id} value={manager._id}>
                          {manager.name}
                        </option>
                      ))}
                    </select>
                  )}
                </td>
                <td>
                  <span className={`status ${turf.isActive ? 'active' : 'inactive'}`}>
                    {turf.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button className="btn btn-sm btn-outline">Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const UsersManagement = () => (
    <div className="users-management">
      <div className="section-header">
        <h2>Users Management</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowCreateManagerModal(true)}
        >
          <FaPlus />
          Add Manager
        </button>
      </div>

      <div className="users-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Joined</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.phone}</td>
                <td>
                  <span className={`role-badge role-${user.role}`}>
                    {user.role}
                  </span>
                </td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td>
                  <span className={`status ${user.isActive ? 'active' : 'inactive'}`}>
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button className="btn btn-sm btn-outline">View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const BookingsManagement = () => (
    <div className="bookings-management">
      <h2>Bookings Management</h2>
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
                <td>{booking.user.name}</td>
                <td>{booking.turf.name}</td>
                <td>{new Date(booking.date).toLocaleDateString()}</td>
                <td>{booking.timeSlot.start} - {booking.timeSlot.end}</td>
                <td>₹{booking.totalAmount}</td>
                <td>
                  <span className={`status status-${booking.status}`}>
                    {booking.status}
                  </span>
                </td>
                <td>
                  <button className="btn btn-sm btn-outline">View</button>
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
    <div className="admin-dashboard">
      <div className="dashboard-sidebar">
        <div className="sidebar-header">
          <h3>Admin Panel</h3>
        </div>
        <nav className="sidebar-nav">
          <Link 
            to="/admin" 
            className={activeTab === 'dashboard' ? 'active' : ''}
          >
            Dashboard
          </Link>
          <Link 
            to="/admin/turfs" 
            className={activeTab === 'turfs' ? 'active' : ''}
          >
            <FaBuilding />
            Turfs
          </Link>
          <Link 
            to="/admin/users" 
            className={activeTab === 'users' ? 'active' : ''}
          >
            <FaUsers />
            Users
          </Link>
          <Link 
            to="/admin/bookings" 
            className={activeTab === 'bookings' ? 'active' : ''}
          >
            <FaCalendarCheck />
            Bookings
          </Link>
          <Link 
            to="/admin/managers" 
            className={activeTab === 'managers' ? 'active' : ''}
          >
            <FaUserTie />
            Managers
          </Link>
        </nav>
      </div>

      <div className="dashboard-content">
        <Routes>
          <Route path="/" element={<DashboardOverview />} />
          <Route path="/turfs" element={<TurfsManagement />} />
          <Route path="/users" element={<UsersManagement />} />
          <Route path="/bookings" element={<BookingsManagement />} />
          <Route path="/managers" element={<UsersManagement />} />
        </Routes>
      </div>

      {/* Create Turf Modal */}
      <Modal
        isOpen={showCreateTurfModal}
        onRequestClose={() => setShowCreateTurfModal(false)}
        className="modal large-modal"
        overlayClassName="modal-overlay"
      >
        <div className="modal-header">
          <h3>Add New Turf</h3>
          <button 
            className="modal-close"
            onClick={() => setShowCreateTurfModal(false)}
          >
            ×
          </button>
        </div>
        
        <form onSubmit={handleCreateTurf} className="turf-form">
          <div className="form-grid">
            <div className="form-group">
              <label>Turf Name</label>
              <input
                type="text"
                value={turfForm.name}
                onChange={(e) => setTurfForm({...turfForm, name: e.target.value})}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Category</label>
              <select
                value={turfForm.category}
                onChange={(e) => setTurfForm({...turfForm, category: e.target.value})}
              >
                <option value="Football">Football</option>
                <option value="Cricket">Cricket</option>
                <option value="Tennis">Tennis</option>
                <option value="Basketball">Basketball</option>
                <option value="Badminton">Badminton</option>
              </select>
            </div>
            
            <div className="form-group full-width">
              <label>Description</label>
              <textarea
                value={turfForm.description}
                onChange={(e) => setTurfForm({...turfForm, description: e.target.value})}
                rows={3}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Address</label>
              <input
                type="text"
                value={turfForm.location.address}
                onChange={(e) => setTurfForm({
                  ...turfForm, 
                  location: {...turfForm.location, address: e.target.value}
                })}
                required
              />
            </div>
            
            <div className="form-group">
              <label>City</label>
              <input
                type="text"
                value={turfForm.location.city}
                onChange={(e) => setTurfForm({
                  ...turfForm, 
                  location: {...turfForm.location, city: e.target.value}
                })}
                required
              />
            </div>
            
            <div className="form-group">
              <label>State</label>
              <input
                type="text"
                value={turfForm.location.state}
                onChange={(e) => setTurfForm({
                  ...turfForm, 
                  location: {...turfForm.location, state: e.target.value}
                })}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Pincode</label>
              <input
                type="text"
                value={turfForm.location.pincode}
                onChange={(e) => setTurfForm({
                  ...turfForm, 
                  location: {...turfForm.location, pincode: e.target.value}
                })}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Price per Hour (₹)</label>
              <input
                type="number"
                value={turfForm.pricing.hourly}
                onChange={(e) => setTurfForm({
                  ...turfForm, 
                  pricing: {...turfForm.pricing, hourly: parseInt(e.target.value)}
                })}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Opening Time</label>
              <input
                type="time"
                value={turfForm.availability.hours.start}
                onChange={(e) => setTurfForm({
                  ...turfForm, 
                  availability: {
                    ...turfForm.availability,
                    hours: {...turfForm.availability.hours, start: e.target.value}
                  }
                })}
              />
            </div>
            
            <div className="form-group">
              <label>Closing Time</label>
              <input
                type="time"
                value={turfForm.availability.hours.end}
                onChange={(e) => setTurfForm({
                  ...turfForm, 
                  availability: {
                    ...turfForm.availability,
                    hours: {...turfForm.availability.hours, end: e.target.value}
                  }
                })}
              />
            </div>
          </div>
          
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={() => setShowCreateTurfModal(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Turf
            </button>
          </div>
        </form>
      </Modal>

      {/* Create Manager Modal */}
      <Modal
        isOpen={showCreateManagerModal}
        onRequestClose={() => setShowCreateManagerModal(false)}
        className="modal"
        overlayClassName="modal-overlay"
      >
        <div className="modal-header">
          <h3>Add New Manager</h3>
          <button 
            className="modal-close"
            onClick={() => setShowCreateManagerModal(false)}
          >
            ×
          </button>
        </div>
        
        <form onSubmit={handleCreateManager} className="manager-form">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={managerForm.name}
              onChange={(e) => setManagerForm({...managerForm, name: e.target.value})}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={managerForm.email}
              onChange={(e) => setManagerForm({...managerForm, email: e.target.value})}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Phone</label>
            <input
              type="tel"
              value={managerForm.phone}
              onChange={(e) => setManagerForm({...managerForm, phone: e.target.value})}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={managerForm.password}
              onChange={(e) => setManagerForm({...managerForm, password: e.target.value})}
              required
            />
          </div>
          
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={() => setShowCreateManagerModal(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Manager
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDashboard;