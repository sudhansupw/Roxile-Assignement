import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { 
  Users, Store, Star, LogOut, Plus, Search, 
  ArrowUpDown, UserCheck, Eye, X, Building 
} from 'lucide-react';

const AdminDashboard = () => {
  const { logout } = useAuth();
  
  // Dashboard stats
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  
  // Tabs: 'users' or 'stores'
  const [activeTab, setActiveTab] = useState('users');

  // Listings lists
  const [usersList, setUsersList] = useState([]);
  const [storesList, setStoresList] = useState([]);

  // Filters state
  const [userFilters, setUserFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [storeFilters, setStoreFilters] = useState({ name: '', address: '' });

  // Sorting state
  const [userSort, setUserSort] = useState({ sortBy: 'name', sortOrder: 'ASC' });
  const [storeSort, setStoreSort] = useState({ sortBy: 'name', sortOrder: 'ASC' });

  // Detail Modal state
  const [selectedUser, setSelectedUser] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Add User Modal state
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [addUserForm, setAddUserForm] = useState({ name: '', email: '', password: '', address: '', role: 'user' });
  const [addUserErrors, setAddUserErrors] = useState({});

  // Add Store Modal state
  const [addStoreOpen, setAddStoreOpen] = useState(false);
  const [addStoreForm, setAddStoreForm] = useState({ name: '', email: '', password: '', address: '' });
  const [addStoreErrors, setAddStoreErrors] = useState({});

  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch Dashboard Stats
  const fetchStats = async () => {
    try {
      const data = await api.get('/users/dashboard-stats');
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  // Fetch Users
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        ...userFilters,
        ...userSort
      }).toString();
      const data = await api.get(`/users?${queryParams}`);
      setUsersList(data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Stores
  const fetchStores = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        ...storeFilters,
        ...storeSort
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
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    } else {
      fetchStores();
    }
  }, [activeTab, userFilters, storeFilters, userSort, storeSort]);

  // Handle User Sort change
  const handleUserSort = (field) => {
    const isAsc = userSort.sortBy === field && userSort.sortOrder === 'ASC';
    setUserSort({
      sortBy: field,
      sortOrder: isAsc ? 'DESC' : 'ASC'
    });
  };

  // Handle Store Sort change
  const handleStoreSort = (field) => {
    const isAsc = storeSort.sortBy === field && storeSort.sortOrder === 'ASC';
    setStoreSort({
      sortBy: field,
      sortOrder: isAsc ? 'DESC' : 'ASC'
    });
  };

  // View User Details
  const handleViewDetails = async (userId) => {
    setActionLoading(true);
    try {
      const data = await api.get(`/users/${userId}`);
      setSelectedUser(data);
      setDetailModalOpen(true);
    } catch (err) {
      alert('Failed to get user details: ' + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Add User Submission
  const handleAddUserSubmit = async (e) => {
    e.preventDefault();
    setAddUserErrors({});

    // Client-side validations
    const errors = {};
    const trimmedName = addUserForm.name.trim();
    if (!trimmedName || trimmedName.length < 20 || trimmedName.length > 60) {
      errors.name = `Name must be between 20 and 60 characters. Current length: ${trimmedName.length}`;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!addUserForm.email || !emailRegex.test(addUserForm.email)) {
      errors.email = 'Please enter a valid email address.';
    }
    const trimmedAddress = addUserForm.address.trim();
    if (!trimmedAddress || trimmedAddress.length > 400) {
      errors.address = 'Address cannot exceed 400 characters.';
    }
    const uppercaseRegex = /[A-Z]/;
    const specialRegex = /[^a-zA-Z0-9]/;
    const pass = addUserForm.password;
    if (!pass || pass.length < 8 || pass.length > 16) {
      errors.password = 'Password must be between 8 and 16 characters.';
    } else if (!uppercaseRegex.test(pass)) {
      errors.password = 'Password must contain at least one uppercase letter.';
    } else if (!specialRegex.test(pass)) {
      errors.password = 'Password must contain at least one special character.';
    }

    if (Object.keys(errors).length > 0) {
      setAddUserErrors(errors);
      return;
    }

    setActionLoading(true);
    try {
      await api.post('/users', {
        name: trimmedName,
        email: addUserForm.email,
        password: addUserForm.password,
        address: trimmedAddress,
        role: addUserForm.role
      });
      setAddUserOpen(false);
      setAddUserForm({ name: '', email: '', password: '', address: '', role: 'user' });
      fetchUsers();
      fetchStats();
    } catch (err) {
      if (err.errors) {
        setAddUserErrors(err.errors);
      } else {
        alert(err.message || 'Failed to add user.');
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Add Store Submission
  const handleAddStoreSubmit = async (e) => {
    e.preventDefault();
    setAddStoreErrors({});

    const errors = {};
    const trimmedName = addStoreForm.name.trim();
    if (!trimmedName || trimmedName.length < 20 || trimmedName.length > 60) {
      errors.name = `Store name must be between 20 and 60 characters. Current length: ${trimmedName.length}`;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!addStoreForm.email || !emailRegex.test(addStoreForm.email)) {
      errors.email = 'Please enter a valid store email address.';
    }
    const trimmedAddress = addStoreForm.address.trim();
    if (!trimmedAddress || trimmedAddress.length > 400) {
      errors.address = 'Store address cannot exceed 400 characters.';
    }
    const uppercaseRegex = /[A-Z]/;
    const specialRegex = /[^a-zA-Z0-9]/;
    const pass = addStoreForm.password;
    if (!pass || pass.length < 8 || pass.length > 16) {
      errors.password = 'Password must be between 8 and 16 characters.';
    } else if (!uppercaseRegex.test(pass)) {
      errors.password = 'Password must contain at least one uppercase letter.';
    } else if (!specialRegex.test(pass)) {
      errors.password = 'Password must contain at least one special character.';
    }

    if (Object.keys(errors).length > 0) {
      setAddStoreErrors(errors);
      return;
    }

    setActionLoading(true);
    try {
      await api.post('/stores', {
        name: trimmedName,
        email: addStoreForm.email,
        password: addStoreForm.password,
        address: trimmedAddress
      });
      setAddStoreOpen(false);
      setAddStoreForm({ name: '', email: '', password: '', address: '' });
      fetchStores();
      fetchStats();
    } catch (err) {
      if (err.errors) {
        setAddStoreErrors(err.errors);
      } else {
        alert(err.message || 'Failed to add store.');
      }
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div style={{ padding: '30px 20px', maxWidth: '1200px', margin: '0 auto' }} className="fade-in">
      {/* Top Header */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '32px'
      }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, background: 'linear-gradient(to right, #FFF, #9CA3AF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Admin Control Center</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Monitor and manage stores, ratings, and user profiles</p>
        </div>
        <button className="btn btn-secondary" onClick={logout} style={{ gap: '8px' }}>
          <LogOut size={16} /> Log Out
        </button>
      </header>

      {/* Metrics Row */}
      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '20px',
        marginBottom: '40px'
      }}>
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ padding: '16px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', color: '#6366F1' }}>
            <Users size={28} />
          </div>
          <div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>Total Users</span>
            <h3 style={{ fontSize: '2rem', fontWeight: 700, marginTop: '4px' }}>{stats.totalUsers}</h3>
          </div>
        </div>
        
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ padding: '16px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px', color: '#10B981' }}>
            <Store size={28} />
          </div>
          <div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>Total Stores</span>
            <h3 style={{ fontSize: '2rem', fontWeight: 700, marginTop: '4px' }}>{stats.totalStores}</h3>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ padding: '16px', background: 'rgba(251, 191, 36, 0.1)', borderRadius: '12px', color: '#FBBF24' }}>
            <Star size={28} />
          </div>
          <div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>Submitted Ratings</span>
            <h3 style={{ fontSize: '2rem', fontWeight: 700, marginTop: '4px' }}>{stats.totalRatings}</h3>
          </div>
        </div>
      </section>

      {/* Navigation Tab Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid var(--border-color)',
        marginBottom: '24px',
        paddingBottom: '8px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div style={{ display: 'flex', gap: '24px' }}>
          <button 
            style={{
              background: 'none',
              border: 'none',
              color: activeTab === 'users' ? '#6366F1' : 'var(--text-secondary)',
              fontSize: '1.1rem',
              fontWeight: 600,
              cursor: 'pointer',
              paddingBottom: '12px',
              borderBottom: activeTab === 'users' ? '2px solid #6366F1' : '2px solid transparent',
              transition: 'all 0.2s ease'
            }}
            onClick={() => setActiveTab('users')}
          >
            Users Directory
          </button>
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
            Stores Directory
          </button>
        </div>

        <div>
          {activeTab === 'users' ? (
            <button className="btn btn-primary" onClick={() => setAddUserOpen(true)} style={{ gap: '8px' }}>
              <Plus size={18} /> Add User
            </button>
          ) : (
            <button className="btn btn-primary" onClick={() => setAddStoreOpen(true)} style={{ gap: '8px' }}>
              <Plus size={18} /> Add Store
            </button>
          )}
        </div>
      </div>

      {/* Users Section */}
      {activeTab === 'users' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          {/* Filters */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '24px'
          }}>
            <div>
              <label className="form-label">Search Name</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Filter by Name..."
                value={userFilters.name}
                onChange={(e) => setUserFilters({ ...userFilters, name: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Search Email</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Filter by Email..."
                value={userFilters.email}
                onChange={(e) => setUserFilters({ ...userFilters, email: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Search Address</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Filter by Address..."
                value={userFilters.address}
                onChange={(e) => setUserFilters({ ...userFilters, address: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Role</label>
              <select 
                className="form-input"
                style={{ appearance: 'none', background: 'rgba(255,255,255,0.04) url("data:image/svg+xml;utf8,<svg fill=\'%23ffffff\' height=\'24\' viewBox=\'0 0 24 24\' width=\'24\' xmlns=\'http://www.w3.org/2000/svg\'><path d=\'M7 10l5 5 5-5z\'/><path d=\'M0 0h24v24H0z\' fill=\'none\'/></svg>") no-repeat right 12px center' }}
                value={userFilters.role}
                onChange={(e) => setUserFilters({ ...userFilters, role: e.target.value })}
              >
                <option value="" style={{ background: '#0B0F19' }}>All Roles</option>
                <option value="user" style={{ background: '#0B0F19' }}>Normal User</option>
                <option value="admin" style={{ background: '#0B0F19' }}>Admin</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="table-container">
            {loading ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading users...</div>
            ) : usersList.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>No users found matching current filters.</div>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th onClick={() => handleUserSort('name')}>
                      Name <ArrowUpDown size={14} style={{ marginLeft: '4px', display: 'inline' }} />
                    </th>
                    <th onClick={() => handleUserSort('email')}>
                      Email <ArrowUpDown size={14} style={{ marginLeft: '4px', display: 'inline' }} />
                    </th>
                    <th onClick={() => handleUserSort('address')}>
                      Address <ArrowUpDown size={14} style={{ marginLeft: '4px', display: 'inline' }} />
                    </th>
                    <th onClick={() => handleUserSort('role')}>
                      Role <ArrowUpDown size={14} style={{ marginLeft: '4px', display: 'inline' }} />
                    </th>
                    <th style={{ cursor: 'default' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.map((userItem) => (
                    <tr key={userItem.id}>
                      <td style={{ fontWeight: 500 }}>{userItem.name}</td>
                      <td>{userItem.email}</td>
                      <td style={{ maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{userItem.address}</td>
                      <td>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          background: userItem.role === 'admin' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                          color: userItem.role === 'admin' ? '#6366F1' : 'var(--text-secondary)'
                        }}>
                          {userItem.role === 'admin' ? 'Administrator' : 'Normal User'}
                        </span>
                      </td>
                      <td>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '6px 12px', fontSize: '0.85rem', gap: '4px' }}
                          onClick={() => handleViewDetails(userItem.id)}
                          disabled={actionLoading}
                        >
                          <Eye size={14} /> Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Stores Section */}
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
                placeholder="Filter by Store Name..."
                value={storeFilters.name}
                onChange={(e) => setStoreFilters({ ...storeFilters, name: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Search Address</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Filter by Address..."
                value={storeFilters.address}
                onChange={(e) => setStoreFilters({ ...storeFilters, address: e.target.value })}
              />
            </div>
          </div>

          {/* Table */}
          <div className="table-container">
            {loading ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading stores...</div>
            ) : storesList.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>No stores found matching criteria.</div>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th onClick={() => handleStoreSort('name')}>
                      Store Name <ArrowUpDown size={14} style={{ marginLeft: '4px', display: 'inline' }} />
                    </th>
                    <th>Email</th>
                    <th onClick={() => handleStoreSort('address')}>
                      Address <ArrowUpDown size={14} style={{ marginLeft: '4px', display: 'inline' }} />
                    </th>
                    <th onClick={() => handleStoreSort('overallRating')}>
                      Rating <ArrowUpDown size={14} style={{ marginLeft: '4px', display: 'inline' }} />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {storesList.map((storeVal) => (
                    <tr key={storeVal.id}>
                      <td style={{ fontWeight: 500 }}>{storeVal.name}</td>
                      <td>{storeVal.email}</td>
                      <td>{storeVal.address}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Star size={16} fill="var(--star-color)" color="var(--star-color)" />
                          <span style={{ fontWeight: 600 }}>{storeVal.overallRating.toFixed(1)}</span>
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

      {/* User Detail Modal */}
      {detailModalOpen && selectedUser && (
        <div className="modal-overlay" onClick={() => setDetailModalOpen(false)}>
          <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Profile Details</h3>
              <button style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => setDetailModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="form-label" style={{ marginBottom: '4px' }}>Name</label>
                <div style={{ fontSize: '1.1rem', fontWeight: 500 }}>{selectedUser.name}</div>
              </div>
              <div>
                <label className="form-label" style={{ marginBottom: '4px' }}>Email</label>
                <div>{selectedUser.email}</div>
              </div>
              <div>
                <label className="form-label" style={{ marginBottom: '4px' }}>Address</label>
                <div style={{ color: 'var(--text-secondary)' }}>{selectedUser.address}</div>
              </div>
              <div>
                <label className="form-label" style={{ marginBottom: '4px' }}>System Role</label>
                <span style={{
                  padding: '4px 8px',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  background: selectedUser.role === 'admin' ? 'rgba(99, 102, 241, 0.15)' : selectedUser.role === 'store_owner' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255,255,255,0.05)',
                  color: selectedUser.role === 'admin' ? '#6366F1' : selectedUser.role === 'store_owner' ? '#10B981' : 'var(--text-secondary)',
                  display: 'inline-block'
                }}>
                  {selectedUser.role === 'admin' ? 'Administrator' : selectedUser.role === 'store_owner' ? 'Store Owner' : 'Normal User'}
                </span>
              </div>

              {selectedUser.role === 'store_owner' && selectedUser.store && (
                <div style={{
                  marginTop: '16px',
                  paddingTop: '16px',
                  borderTop: '1px solid var(--border-color)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10B981' }}>
                    <Building size={18} />
                    <span style={{ fontWeight: 600 }}>Linked Store Details</span>
                  </div>
                  <div>
                    <label className="form-label" style={{ marginBottom: '2px' }}>Store Name</label>
                    <div style={{ fontWeight: 500 }}>{selectedUser.store.name}</div>
                  </div>
                  <div>
                    <label className="form-label" style={{ marginBottom: '2px' }}>Overall Rating</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Star size={18} fill="var(--star-color)" color="var(--star-color)" />
                      <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{selectedUser.store.averageRating.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {addUserOpen && (
        <div className="modal-overlay" onClick={() => setAddUserOpen(false)}>
          <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Add New User</h3>
              <button style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => setAddUserOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddUserSubmit}>
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label className="form-label">Full Name</label>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{addUserForm.name.trim().length} / 20-60</span>
                </div>
                <input 
                  type="text" 
                  className="form-input" 
                  value={addUserForm.name} 
                  onChange={(e) => setAddUserForm({ ...addUserForm, name: e.target.value })} 
                  placeholder="At least 20 characters..."
                />
                {addUserErrors.name && <div className="form-error">{addUserErrors.name}</div>}
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input 
                  type="email" 
                  className="form-input" 
                  value={addUserForm.email} 
                  onChange={(e) => setAddUserForm({ ...addUserForm, email: e.target.value })} 
                  placeholder="user@example.com"
                />
                {addUserErrors.email && <div className="form-error">{addUserErrors.email}</div>}
              </div>

              <div className="form-group">
                <label className="form-label">Address</label>
                <textarea 
                  className="form-input" 
                  style={{ minHeight: '60px' }}
                  value={addUserForm.address} 
                  onChange={(e) => setAddUserForm({ ...addUserForm, address: e.target.value })} 
                  placeholder="Max 400 characters..."
                />
                {addUserErrors.address && <div className="form-error">{addUserErrors.address}</div>}
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input 
                  type="password" 
                  className="form-input" 
                  value={addUserForm.password} 
                  onChange={(e) => setAddUserForm({ ...addUserForm, password: e.target.value })} 
                  placeholder="Min 8 chars, 1 uppercase, 1 special"
                />
                {addUserErrors.password && <div className="form-error">{addUserErrors.password}</div>}
              </div>

              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label className="form-label">System Role</label>
                <select 
                  className="form-input"
                  style={{ appearance: 'none', background: 'rgba(255,255,255,0.04) url("data:image/svg+xml;utf8,<svg fill=\'%23ffffff\' height=\'24\' viewBox=\'0 0 24 24\' width=\'24\' xmlns=\'http://www.w3.org/2000/svg\'><path d=\'M7 10l5 5 5-5z\'/><path d=\'M0 0h24v24H0z\' fill=\'none\'/></svg>") no-repeat right 12px center' }}
                  value={addUserForm.role}
                  onChange={(e) => setAddUserForm({ ...addUserForm, role: e.target.value })}
                >
                  <option value="user" style={{ background: '#0B0F19' }}>Normal User</option>
                  <option value="admin" style={{ background: '#0B0F19' }}>System Administrator</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setAddUserOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={actionLoading}>
                  {actionLoading ? 'Saving...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Store Modal */}
      {addStoreOpen && (
        <div className="modal-overlay" onClick={() => setAddStoreOpen(false)}>
          <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Register New Store</h3>
              <button style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => setAddStoreOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddStoreSubmit}>
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label className="form-label">Store Name</label>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{addStoreForm.name.trim().length} / 20-60</span>
                </div>
                <input 
                  type="text" 
                  className="form-input" 
                  value={addStoreForm.name} 
                  onChange={(e) => setAddStoreForm({ ...addStoreForm, name: e.target.value })} 
                  placeholder="At least 20 characters..."
                />
                {addStoreErrors.name && <div className="form-error">{addStoreErrors.name}</div>}
              </div>

              <div className="form-group">
                <label className="form-label">Store Email (Owner Login Email)</label>
                <input 
                  type="email" 
                  className="form-input" 
                  value={addStoreForm.email} 
                  onChange={(e) => setAddStoreForm({ ...addStoreForm, email: e.target.value })} 
                  placeholder="store@example.com"
                />
                {addStoreErrors.email && <div className="form-error">{addStoreErrors.email}</div>}
              </div>

              <div className="form-group">
                <label className="form-label">Store Address</label>
                <textarea 
                  className="form-input" 
                  style={{ minHeight: '60px' }}
                  value={addStoreForm.address} 
                  onChange={(e) => setAddStoreForm({ ...addStoreForm, address: e.target.value })} 
                  placeholder="Store location address (Max 400)..."
                />
                {addStoreErrors.address && <div className="form-error">{addStoreErrors.address}</div>}
              </div>

              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label className="form-label">Owner Password</label>
                <input 
                  type="password" 
                  className="form-input" 
                  value={addStoreForm.password} 
                  onChange={(e) => setAddStoreForm({ ...addStoreForm, password: e.target.value })} 
                  placeholder="Owner's login password (Min 8 chars, 1 upper, 1 spec)"
                />
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  This creates a Store Owner profile. They will log in using the store's email.
                </div>
                {addStoreErrors.password && <div className="form-error">{addStoreErrors.password}</div>}
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setAddStoreOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={actionLoading}>
                  {actionLoading ? 'Register Store' : 'Register Store'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
