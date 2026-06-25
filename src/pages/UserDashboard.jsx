import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { 
  Store, Star, LogOut, Search, ArrowUpDown, 
  Lock, Eye, ShieldAlert, CheckCircle, X
} from 'lucide-react';

const UserDashboard = () => {
  const { user, logout, changePassword } = useAuth();
  
  // Tabs: 'stores' or 'password'
  const [activeTab, setActiveTab] = useState('stores');
  
  // Stores list
  const [storesList, setStoresList] = useState([]);
  
  // Search Filters
  const [filters, setFilters] = useState({ name: '', address: '' });
  
  // Sorting
  const [sort, setSort] = useState({ sortBy: 'name', sortOrder: 'ASC' });

  // Rate Modal state
  const [rateModalOpen, setRateModalOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [hoverRating, setHoverRating] = useState(null);

  // Change Password state
  const [pwdForm, setPwdForm] = useState({ oldPassword: '', newPassword: '' });
  const [pwdErrors, setPwdErrors] = useState({});
  const [pwdSuccess, setPwdSuccess] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchStores = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        ...filters,
        ...sort
      }).toString();
      const data = await api.get(`/stores?${queryParams}`);
      setStoresList(data);
    } catch (err) {
      console.error('Failed to fetch stores:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'stores') {
      fetchStores();
    }
  }, [activeTab, filters, sort]);

  const handleSort = (field) => {
    const isAsc = sort.sortBy === field && sort.sortOrder === 'ASC';
    setSort({
      sortBy: field,
      sortOrder: isAsc ? 'DESC' : 'ASC'
    });
  };

  // Open Submit Rating Modal
  const openRateModal = (store, isModify = false) => {
    setSelectedStore({ ...store, isModify });
    setRatingValue(store.userRating || 5);
    setRateModalOpen(true);
  };

  // Submit Rating (POST/PUT)
  const handleRatingSubmit = async () => {
    setActionLoading(true);
    try {
      const payload = {
        storeId: selectedStore.id,
        rating: ratingValue
      };

      if (selectedStore.isModify) {
        await api.put('/ratings', payload);
      } else {
        await api.post('/ratings', payload);
      }

      setRateModalOpen(false);
      fetchStores();
    } catch (err) {
      alert(err.message || 'Failed to submit rating.');
    } finally {
      setActionLoading(false);
    }
  };

  // Change Password Submission
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwdErrors({});
    setPwdSuccess('');

    const errors = {};
    if (!pwdForm.oldPassword) {
      errors.oldPassword = 'Old password is required.';
    }

    const uppercaseRegex = /[A-Z]/;
    const specialRegex = /[^a-zA-Z0-9]/;
    const newPass = pwdForm.newPassword;
    if (!newPass) {
      errors.newPassword = 'New password is required.';
    } else if (newPass.length < 8 || newPass.length > 16) {
      errors.newPassword = 'New password must be between 8 and 16 characters.';
    } else if (!uppercaseRegex.test(newPass)) {
      errors.newPassword = 'New password must contain at least one uppercase letter.';
    } else if (!specialRegex.test(newPass)) {
      errors.newPassword = 'New password must contain at least one special character.';
    }

    if (Object.keys(errors).length > 0) {
      setPwdErrors(errors);
      return;
    }

    setActionLoading(true);
    try {
      await changePassword(pwdForm.oldPassword, pwdForm.newPassword);
      setPwdSuccess('Your password has been changed successfully!');
      setPwdForm({ oldPassword: '', newPassword: '' });
    } catch (err) {
      if (err.errors) {
        setPwdErrors(err.errors);
      } else {
        setPwdErrors({ oldPassword: err.message || 'Password update failed.' });
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Helper to render stars
  const renderStars = (rating) => {
    const stars = [];
    const rounded = Math.round(rating);
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star 
          key={i} 
          size={14} 
          fill={i <= rounded ? 'var(--star-color)' : 'none'} 
          color={i <= rounded ? 'var(--star-color)' : 'rgba(255,255,255,0.2)'} 
        />
      );
    }
    return <div className="star-indicator">{stars}</div>;
  };

  return (
    <div style={{ padding: '30px 20px', maxWidth: '1000px', margin: '0 auto' }} className="fade-in">
      {/* Top Header */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '32px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, background: 'linear-gradient(to right, #FFF, #9CA3AF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Stores Directory</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Welcome, <strong style={{ color: 'var(--text-primary)' }}>{user ? user.name : 'User'}</strong>. Rate your experiences at local stores.
          </p>
        </div>
        <button className="btn btn-secondary" onClick={logout} style={{ gap: '8px' }}>
          <LogOut size={16} /> Log Out
        </button>
      </header>

      {/* Tab Navigation */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid var(--border-color)',
        marginBottom: '24px',
        paddingBottom: '8px',
        gap: '24px'
      }}>
        <button 
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'stores' ? '#6366F1' : 'var(--text-secondary)',
            fontSize: '1.1rem',
            fontWeight: 600,
            cursor: 'pointer',
            paddingBottom: '12px',
            borderBottom: activeTab === 'stores' ? '2px solid #6366F1' : '2px solid transparent',
            transition: 'all 0.2s ease'
          }}
          onClick={() => setActiveTab('stores')}
        >
          Registered Stores
        </button>
        <button 
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'password' ? '#6366F1' : 'var(--text-secondary)',
            fontSize: '1.1rem',
            fontWeight: 600,
            cursor: 'pointer',
            paddingBottom: '12px',
            borderBottom: activeTab === 'password' ? '2px solid #6366F1' : '2px solid transparent',
            transition: 'all 0.2s ease'
          }}
          onClick={() => setActiveTab('password')}
        >
          Account Security
        </button>
      </div>

      {/* Stores Browser Tab */}
      {activeTab === 'stores' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          {/* Filters */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '16px',
            marginBottom: '24px'
          }}>
            <div>
              <label className="form-label">Search Store Name</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Search by name..."
                value={filters.name}
                onChange={(e) => setFilters({ ...filters, name: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Search Address</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Search by address..."
                value={filters.address}
                onChange={(e) => setFilters({ ...filters, address: e.target.value })}
              />
            </div>
          </div>

          {/* Stores Listing */}
          <div className="table-container">
            {loading ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading stores...</div>
            ) : storesList.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>No stores registered on the platform yet.</div>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th onClick={() => handleSort('name')}>
                      Store Name <ArrowUpDown size={14} style={{ marginLeft: '4px', display: 'inline' }} />
                    </th>
                    <th onClick={() => handleSort('address')}>
                      Address <ArrowUpDown size={14} style={{ marginLeft: '4px', display: 'inline' }} />
                    </th>
                    <th onClick={() => handleSort('overallRating')}>
                      Overall Rating <ArrowUpDown size={14} style={{ marginLeft: '4px', display: 'inline' }} />
                    </th>
                    <th>My Submitted Rating</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {storesList.map((store) => (
                    <tr key={store.id}>
                      <td style={{ fontWeight: 600 }}>{store.name}</td>
                      <td>{store.address}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {renderStars(store.overallRating)}
                          <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{store.overallRating.toFixed(1)}</span>
                        </div>
                      </td>
                      <td>
                        {store.userRating ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--star-color)' }}>
                            <Star size={16} fill="var(--star-color)" color="var(--star-color)" />
                            <span style={{ fontWeight: 700 }}>{store.userRating}</span>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Not rated yet</span>
                        )}
                      </td>
                      <td>
                        {store.userRating ? (
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                            onClick={() => openRateModal(store, true)}
                          >
                            Modify Rating
                          </button>
                        ) : (
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: '6px 14px', fontSize: '0.85rem', boxShadow: 'none' }}
                            onClick={() => openRateModal(store, false)}
                          >
                            Rate Store
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Account Security Tab */}
      {activeTab === 'password' && (
        <div className="glass-panel" style={{ padding: '30px', maxWidth: '500px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Lock size={18} style={{ color: '#6366F1' }} /> Update Password
          </h2>

          {pwdSuccess && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 16px',
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.2)',
              borderRadius: '8px',
              color: 'var(--success-color)',
              fontSize: '0.9rem',
              marginBottom: '24px'
            }}>
              <CheckCircle size={20} style={{ flexShrink: 0 }} />
              <span>{pwdSuccess}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input 
                type="password" 
                className="form-input" 
                placeholder="Enter current password"
                value={pwdForm.oldPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, oldPassword: e.target.value })}
                disabled={actionLoading}
              />
              {pwdErrors.oldPassword && <div className="form-error">{pwdErrors.oldPassword}</div>}
            </div>

            <div className="form-group" style={{ marginBottom: '24px' }}>
              <label className="form-label">New Password</label>
              <input 
                type="password" 
                className="form-input" 
                placeholder="Enter new password"
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                disabled={actionLoading}
              />
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
                Must be 8-16 characters with 1 uppercase letter and 1 special symbol.
              </div>
              {pwdErrors.newPassword && <div className="form-error">{pwdErrors.newPassword}</div>}
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={actionLoading}>
              {actionLoading ? 'Updating...' : 'Change Password'}
            </button>
          </form>
        </div>
      )}

      {/* Interactive Rating Modal */}
      {rateModalOpen && selectedStore && (
        <div className="modal-overlay" onClick={() => setRateModalOpen(false)}>
          <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', textAlign: 'left' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                {selectedStore.isModify ? 'Modify Rating' : 'Submit Rating'}
              </h3>
              <button style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => setRateModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '10px' }}>
              How was your experience at
            </p>
            <h4 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'white', marginBottom: '24px' }}>
              {selectedStore.name}
            </h4>

            {/* Interactive Stars Row */}
            <div style={{ marginBottom: '32px' }}>
              <div className="star-rating-selector">
                {[1, 2, 3, 4, 5].map((index) => {
                  const isActive = hoverRating !== null ? index <= hoverRating : index <= ratingValue;
                  return (
                    <button
                      key={index}
                      type="button"
                      className={`star-btn ${isActive ? 'active' : ''}`}
                      onMouseEnter={() => setHoverRating(index)}
                      onMouseLeave={() => setHoverRating(null)}
                      onClick={() => setRatingValue(index)}
                    >
                      <Star size={36} fill={isActive ? 'var(--star-color)' : 'none'} />
                    </button>
                  );
                })}
              </div>
              <div style={{ marginTop: '12px', fontSize: '1rem', fontWeight: 700, color: 'var(--star-color)' }}>
                {ratingValue} / 5 ({
                  ratingValue === 1 ? 'Poor' : 
                  ratingValue === 2 ? 'Fair' : 
                  ratingValue === 3 ? 'Good' : 
                  ratingValue === 4 ? 'Very Good' : 'Excellent'
                })
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setRateModalOpen(false)}>Cancel</button>
              <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={handleRatingSubmit} disabled={actionLoading}>
                {actionLoading ? 'Saving...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
