import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, User, Mail, MapPin, Lock, ShieldAlert } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    // Name Validation: Min 20, Max 60
    const trimmedName = name.trim();
    if (!trimmedName) {
      newErrors.name = 'Name is required.';
    } else if (trimmedName.length < 20 || trimmedName.length > 60) {
      newErrors.name = `Name must be between 20 and 60 characters. Current length: ${trimmedName.length}`;
    }

    // Email Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      newErrors.email = 'Email address is required.';
    } else if (!emailRegex.test(email)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    // Address Validation: Max 400
    const trimmedAddress = address.trim();
    if (!trimmedAddress) {
      newErrors.address = 'Address is required.';
    } else if (trimmedAddress.length > 400) {
      newErrors.address = `Address cannot exceed 400 characters. Current: ${trimmedAddress.length}`;
    }

    // Password Validation: 8-16 chars, 1 uppercase, 1 special char
    const uppercaseRegex = /[A-Z]/;
    const specialRegex = /[^a-zA-Z0-9]/;
    if (!password) {
      newErrors.password = 'Password is required.';
    } else if (password.length < 8 || password.length > 16) {
      newErrors.password = 'Password must be between 8 and 16 characters.';
    } else if (!uppercaseRegex.test(password)) {
      newErrors.password = 'Password must contain at least one uppercase letter.';
    } else if (!specialRegex.test(password)) {
      newErrors.password = 'Password must contain at least one special character.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setErrors({});

    if (!validateForm()) return;

    setLoading(true);
    try {
      await register(name.trim(), email, password, address.trim());
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      if (err.errors) {
        setErrors(err.errors);
      } else {
        setError(err.message || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '90vh',
      padding: '40px 20px'
    }} className="fade-in">
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '480px',
        padding: '40px 30px',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{
            display: 'inline-flex',
            padding: '12px',
            background: 'rgba(99, 102, 241, 0.1)',
            borderRadius: '12px',
            color: '#6366F1',
            marginBottom: '16px'
          }}>
            <UserPlus size={32} />
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '8px' }}>Create Account</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Register as a normal user to start rating stores
          </p>
        </div>

        {error && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 16px',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: '8px',
            color: 'var(--danger-color)',
            fontSize: '0.9rem',
            marginBottom: '24px'
          }}>
            <ShieldAlert size={20} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label" htmlFor="name">Full Name</label>
              <span style={{ fontSize: '0.75rem', color: name.trim().length >= 20 && name.trim().length <= 60 ? 'var(--success-color)' : 'var(--text-secondary)' }}>
                {name.trim().length} / 20-60 chars
              </span>
            </div>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)'
              }} />
              <input
                id="name"
                type="text"
                className="form-input"
                style={{ paddingLeft: '44px' }}
                placeholder="e.g. Johnathan Alexander Smithson"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
              />
            </div>
            {errors.name && <div className="form-error">{errors.name}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)'
              }} />
              <input
                id="email"
                type="email"
                className="form-input"
                style={{ paddingLeft: '44px' }}
                placeholder="john.smithson@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>
            {errors.email && <div className="form-error">{errors.email}</div>}
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label" htmlFor="address">Address</label>
              <span style={{ fontSize: '0.75rem', color: address.trim().length <= 400 ? 'var(--text-secondary)' : 'var(--danger-color)' }}>
                {address.trim().length} / 400 max
              </span>
            </div>
            <div style={{ position: 'relative' }}>
              <MapPin size={18} style={{
                position: 'absolute',
                left: '14px',
                top: '16px',
                color: 'var(--text-secondary)'
              }} />
              <textarea
                id="address"
                className="form-input"
                style={{ paddingLeft: '44px', minHeight: '80px', resize: 'vertical' }}
                placeholder="Enter your complete home address..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                disabled={loading}
              />
            </div>
            {errors.address && <div className="form-error">{errors.address}</div>}
          </div>

          <div className="form-group" style={{ marginBottom: '28px' }}>
            <label className="form-label" htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)'
              }} />
              <input
                id="password"
                type="password"
                className="form-input"
                style={{ paddingLeft: '44px' }}
                placeholder="Password (Min 1 uppercase, 1 special)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
              Must be 8-16 characters with 1 uppercase letter and 1 special symbol.
            </div>
            {errors.password && <div className="form-error">{errors.password}</div>}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px' }}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <div style={{
          textAlign: 'center',
          marginTop: '24px',
          fontSize: '0.9rem',
          color: 'var(--text-secondary)'
        }}>
          Already have an account?{' '}
          <Link to="/login" style={{
            color: 'var(--accent-color)',
            textDecoration: 'none',
            fontWeight: 500
          }}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
