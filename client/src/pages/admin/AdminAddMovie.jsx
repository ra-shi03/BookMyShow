import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../../api';
import './admin.css';

export default function AdminAddMovie() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    duration: '',
    genre: '',
    releaseDate: '',
    cast: '',
    language: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const castArray = form.cast
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      await adminApi.createMovie({
        title: form.title,
        description: form.description,
        duration: Number(form.duration),
        genre: form.genre,
        releaseDate: form.releaseDate,
        cast: castArray,
        language: form.language,
      });
      navigate('/admin');
    } catch (err) {
      const errors = err.data?.errors;
      setError(errors ? errors.join(', ') : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="page-title">Add Movie</h1>
      <p className="page-subtitle">Create a new movie in the catalogue</p>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="card admin-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Title *</label>
          <input id="title" name="title" value={form.title} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="duration">Duration (minutes) *</label>
            <input
              id="duration"
              name="duration"
              type="number"
              min={1}
              value={form.duration}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="genre">Genre *</label>
            <input id="genre" name="genre" value={form.genre} onChange={handleChange} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="releaseDate">Release Date *</label>
            <input
              id="releaseDate"
              name="releaseDate"
              type="date"
              value={form.releaseDate}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="language">Language *</label>
            <input
              id="language"
              name="language"
              value={form.language}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="cast">Cast (comma-separated) *</label>
          <input
            id="cast"
            name="cast"
            placeholder="Actor 1, Actor 2, Actor 3"
            value={form.cast}
            onChange={handleChange}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating...' : 'Create Movie'}
        </button>
      </form>
    </div>
  );
}
