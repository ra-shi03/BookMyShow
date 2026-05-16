import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import './Auth.css';

export default function Signup() {
  const { signup, isAuthenticated, user, loading: authLoading } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      navigate(user.role === 'admin' ? '/admin' : '/movies', { replace: true });
    }
  }, [authLoading, isAuthenticated, user, navigate]);

  if (authLoading || isAuthenticated) {
    return <p className="loading">Loading...</p>;
  }

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const registered = await signup({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
      });
      navigate(registered.role === 'admin' ? '/admin' : '/movies', { replace: true });
    } catch (err) {
      const errors = err.data?.errors;
      setError(errors ? errors.join(', ') : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1>Sign Up</h1>
        <p className="auth-subtitle">Create your BookMyShow Lite+++ account</p>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="role-selector">
          <button
            type="button"
            className={`role-option ${form.role === 'user' ? 'is-active' : ''}`}
            onClick={() => setForm((p) => ({ ...p, role: 'user' }))}
          >
            User Account
          </button>
          <button
            type="button"
            className={`role-option ${form.role === 'admin' ? 'is-active' : ''}`}
            onClick={() => setForm((p) => ({ ...p, role: 'admin' }))}
          >
            Admin Account
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your name"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Min. 6 characters"
              required
              minLength={6}
            />
          </div>
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              required
              minLength={6}
            />
          </div>
          <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
            {loading ? 'Creating account...' : `Sign up as ${form.role === 'admin' ? 'Admin' : 'User'}`}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
