import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import './Auth.css';

export default function Login() {
  const { login, isAuthenticated, user, loading: authLoading } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [form, setForm] = useState({ email: '', password: '', role: 'user' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      navigate(user.role === 'admin' ? '/admin' : from === '/login' ? '/movies' : from, {
        replace: true,
      });
    }
  }, [authLoading, isAuthenticated, user, navigate, from]);

  if (authLoading || isAuthenticated) {
    return <p className="loading">Loading...</p>;
  }

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedIn = await login({
        email: form.email,
        password: form.password,
        role: form.role,
      });
      const redirect =
        loggedIn.role === 'admin' ? '/admin' : from && from !== '/login' ? from : '/movies';
      navigate(redirect, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1>Login</h1>
        <p className="auth-subtitle">Sign in to your BookMyShow Lite+++ account</p>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="role-selector">
          <button
            type="button"
            className={`role-option ${form.role === 'user' ? 'is-active' : ''}`}
            onClick={() => setForm((p) => ({ ...p, role: 'user' }))}
          >
            User Login
          </button>
          <button
            type="button"
            className={`role-option ${form.role === 'admin' ? 'is-active' : ''}`}
            onClick={() => setForm((p) => ({ ...p, role: 'admin' }))}
          >
            Admin Login
          </button>
        </div>

        <form onSubmit={handleSubmit}>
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
              autoComplete="email"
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
              placeholder="••••••••"
              required
              minLength={6}
              autoComplete="current-password"
            />
          </div>
          <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
            {loading ? 'Signing in...' : `Login as ${form.role === 'admin' ? 'Admin' : 'User'}`}
          </button>
        </form>

        <p className="auth-footer">
          Don&apos;t have an account? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
