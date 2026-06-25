import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { 
  Store, Star, LogOut, ArrowUpDown, Lock, 
  MessageSquare, ShieldAlert, CheckCircle, Calendar
} from 'lucide-react';

const OwnerDashboard = () => {
  const { logout, changePassword } = useAuth();
  
  // Tabs: 'reviews' or 'security'
  const [activeTab, setActiveTab] = useState('reviews');

  // Dashboard state
  const [dashboardData, setDashboardData] = useState({
    store: { name: '', email: '', address: '' },
    averageRating: 0,
    raters: []
  });

  // Sorting
  const [sort, setSort] = useState({ sortBy: 'createdAt', sortOrder: 'DESC' });

  // Change Password form
  const [pwdForm, setPwdForm] = useState({ oldPassword: '', newPassword: '' });
  const [pwdErrors, setPwdErrors] = useState({});
  const [pwdSuccess, setPwdSuccess] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams(sort).toString();
      const data = await api.get(`/stores/owner-dashboard?${queryParams}`);
      setDashboardData(data);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'reviews') {
      fetchDashboardData();
    }
  }, [activeTab, sort]);

  const handleSort = (field) => {
    const isAsc = sort.sortBy === field && sort.sortOrder === 'ASC';
    setSort({
      sortBy: field,
      sortOrder: isAsc ? 'DESC' : 'ASC'
    });
  };

  // Change Password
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

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div style={{ padding: '30px 20px', maxWidth: '1100px', margin: '0 auto' }} className="fade-in">
      {/* Header */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '32px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, background: 'linear-gradient(to right, #FFF, #9CA3AF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Store Owner Dashboard
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Monitor ratings and feedback details for your store
          </p>
        </div>
        <button className="btn btn-secondary" onClick={logout} style={{ gap: '8px' }}>
          <LogOut size={16} /> Log Out
        </button>
      </header>

      {/* Store Banner Panel */}
      <section style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '24px',
        marginBottom: '40px',
      }}>
        {/* Store Profile Card */}
        <div className="glass-panel" style={{ padding: '30px', flex: '2 1 500px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#6366F1', marginBottom: '16px' }}>
            <Store size={28} />
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white' }}>{dashboardData.store.name || 'Loading Store...'}</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.95rem' }}>
            <div>
              <span style={{ color: 'var(--text-secondary)' }}>Contact Email:</span>{' '}
              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{dashboardData.store.email}</span>
            </div>
            <div>
              <span style={{ color: 'var(--text-secondary)' }}>Store Location:</span>{' '}
              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{dashboardData.store.address}</span>
            </div>
          </div>
        </div>

        {/* Rating Metric Circle */}
        <div className="glass-panel" style={{
          padding: '30px',
          flex: '1 1 280px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          background: 'radial-gradient(circle at center, rgba(99, 102, 241, 0.05) 0%, transparent 70%), var(--bg-card)'
        }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>
            Average Store Rating
          </span>
          <div style={{
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            background: 'rgba(251, 191, 36, 0.05)',
            border: '2px solid var(--star-color)',
            boxShadow: '0 0 20px 0 rgba(251, 191, 36, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '12px'
          }}>
            <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--star-color)' }}>
              {dashboardData.averageRating.toFixed(1)}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
            {[1, 2, 3, 4, 5].map((s) => (
              <Star 
                key={s} 
                size={18} 
                fill={s <= Math.round(dashboardData.averageRating) ? 'var(--star-color)' : 'none'} 
                color={s <= Math.round(dashboardData.averageRating) ? 'var(--star-color)' : 'rgba(255,255,255,0.15)'}
              />
            ))}
          </div>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
            Based on {dashboardData.raters.length} customer ratings
          </span>
        </div>
      </section>

      {/* Tabs */}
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
            color: activeTab === 'reviews' ? '#6366F1' : 'var(--text-secondary)',
            fontSize: '1.1rem',
            fontWeight: 600,
            cursor: 'pointer',
            paddingBottom: '12px',
            borderBottom: activeTab === 'reviews' ? '2px solid #6366F1' : '2px solid transparent',
            transition: 'all 0.2s ease'
          }}
          onClick={() => setActiveTab('reviews')}
        >
          Customer Reviews
        </button>
        <button 
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'security' ? '#6366F1' : 'var(--text-secondary)',
            fontSize: '1.1rem',
            fontWeight: 600,
            cursor: 'pointer',
            paddingBottom: '12px',
            borderBottom: activeTab === 'security' ? '2px solid #6366F1' : '2px solid transparent',
            transition: 'all 0.2s ease'
          }}
          onClick={() => setActiveTab('security')}
        >
          Security Settings
        </button>
      </div>

      {/* Reviews Tab */}
      {activeTab === 'reviews' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', color: 'var(--text-secondary)' }}>
            <MessageSquare size={20} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'white' }}>Submitted Reviews</h3>
          </div>

          <div className="table-container">
            {loading ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading reviews...</div>
            ) : dashboardData.raters.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>No ratings submitted for your store yet.</div>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th onClick={() => handleSort('name')}>
                      Customer Name <ArrowUpDown size={14} style={{ marginLeft: '4px', display: 'inline' }} />
                    </th>
                    <th onClick={() => handleSort('email')}>
                      Customer Email <ArrowUpDown size={14} style={{ marginLeft: '4px', display: 'inline' }} />
                    </th>
                    <th onClick={() => handleSort('address')}>
                      Customer Address <ArrowUpDown size={14} style={{ marginLeft: '4px', display: 'inline' }} />
                    </th>
                    <th onClick={() => handleSort('rating')}>
                      Rating <ArrowUpDown size={14} style={{ marginLeft: '4px', display: 'inline' }} />
                    </th>
                    <th onClick={() => handleSort('createdAt')}>
                      Date <ArrowUpDown size={14} style={{ marginLeft: '4px', display: 'inline' }} />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.raters.map((r) => (
                    <tr key={r.ratingId}>
                      <td style={{ fontWeight: 600 }}>{r.name}</td>
                      <td>{r.email}</td>
                      <td style={{ maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.address}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Star size={16} fill="var(--star-color)" color="var(--star-color)" />
                          <span style={{ fontWeight: 700, color: 'var(--star-color)' }}>{r.rating}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          <Calendar size={14} />
                          {formatDate(r.createdAt)}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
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
    </div>
  );
};

export default OwnerDashboard;
