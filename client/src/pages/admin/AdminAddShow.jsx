import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../../api';
import './admin.css';

export default function AdminAddShow() {
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [form, setForm] = useState({ movieId: '', time: '', totalSeats: 30 });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    adminApi
      .getMovies()
      .then(setMovies)
      .catch((err) => setError(err.message));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'totalSeats' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await adminApi.createShow(form);
      setSuccess('Show created successfully with 30 auto-generated seats.');
      setForm({ movieId: '', time: '', totalSeats: 30 });
      setTimeout(() => navigate('/admin'), 1500);
    } catch (err) {
      const errors = err.data?.errors;
      setError(errors ? errors.join(', ') : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="page-title">Add Show</h1>
      <p className="page-subtitle">Schedule a show for an existing movie</p>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form className="card admin-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="movieId">Movie *</label>
          <select id="movieId" name="movieId" value={form.movieId} onChange={handleChange} required>
            <option value="">Select a movie</option>
            {movies.map((m) => (
              <option key={m._id} value={m._id}>
                {m.title}
              </option>
            ))}
          </select>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="time">Show Time *</label>
            <input
              id="time"
              name="time"
              placeholder="7:00 PM"
              value={form.time}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="totalSeats">Total Seats</label>
            <input
              id="totalSeats"
              name="totalSeats"
              type="number"
              value={form.totalSeats}
              readOnly
            />
          </div>
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading || !movies.length}>
          {loading ? 'Creating...' : 'Create Show'}
        </button>
      </form>
    </div>
  );
}
