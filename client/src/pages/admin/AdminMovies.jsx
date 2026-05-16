import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api';
import MovieFilters, { EMPTY_FILTERS } from '../../components/MovieFilters';
import './admin.css';

export default function AdminMovies() {
  const [movies, setMovies] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const hasActiveFilters =
    filters.search.trim() || filters.genre.trim() || filters.language.trim();

  const loadMovies = useCallback(() => {
    setLoading(true);
    setError('');
    setMovies([]);

    const params = hasActiveFilters
      ? {
          search: filters.search.trim(),
          genre: filters.genre.trim(),
          language: filters.language.trim(),
        }
      : {};

    adminApi
      .getMovies(params)
      .then(setMovies)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [filters.search, filters.genre, filters.language, hasActiveFilters]);

  useEffect(() => {
    const timer = setTimeout(loadMovies, hasActiveFilters ? 300 : 0);
    return () => clearTimeout(timer);
  }, [loadMovies, hasActiveFilters]);

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Admin — Movies</h1>
          <p className="page-subtitle">Manage platform movie catalogue</p>
        </div>
        <Link to="/admin/movies/new" className="btn btn-primary">
          + Add Movie
        </Link>
      </div>

      <MovieFilters
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(EMPTY_FILTERS)}
      />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="loading">Loading...</p>
      ) : movies.length === 0 ? (
        <div className="card">
          <p>No movies match your search.</p>
        </div>
      ) : (
        <>
          <p className="results-count">{movies.length} movie(s) found</p>
          <div className="table-wrap card">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Genre</th>
                  <th>Duration</th>
                  <th>Language</th>
                  <th>Release</th>
                </tr>
              </thead>
              <tbody>
                {movies.map((m) => (
                  <tr key={m._id}>
                    <td>{m.title}</td>
                    <td>{m.genre}</td>
                    <td>{m.duration} min</td>
                    <td>{m.language}</td>
                    <td>{new Date(m.releaseDate).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
