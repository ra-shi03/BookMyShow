import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api';
import MovieFilters, { EMPTY_FILTERS } from '../../components/MovieFilters';
import './admin.css';
import './AdminShows.css';

function buildShowParams(filters) {
  if (filters.movieId) {
    return { movieId: filters.movieId };
  }
  const params = {};
  if (filters.search.trim()) params.search = filters.search.trim();
  if (filters.genre.trim()) params.genre = filters.genre.trim();
  if (filters.language.trim()) params.language = filters.language.trim();
  return params;
}

function countBookedSeats(show) {
  return show.seats?.filter((s) => s.isBooked).length ?? 0;
}

export default function AdminShows() {
  const [movies, setMovies] = useState([]);
  const [shows, setShows] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi.getMovies().then(setMovies).catch(() => {});
  }, []);

  const hasActiveFilters =
    filters.movieId ||
    filters.search.trim() ||
    filters.genre.trim() ||
    filters.language.trim();

  const loadShows = useCallback(() => {
    setLoading(true);
    setError('');
    setShows([]);
    adminApi
      .getShows(buildShowParams(filters))
      .then(setShows)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [
    filters.movieId,
    filters.search,
    filters.genre,
    filters.language,
    hasActiveFilters,
  ]);

  useEffect(() => {
    const timer = setTimeout(loadShows, hasActiveFilters ? 300 : 0);
    return () => clearTimeout(timer);
  }, [loadShows, hasActiveFilters]);

  const handleReset = () => setFilters(EMPTY_FILTERS);

  return (
    <div className="admin-shows-page">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Admin — Shows</h1>
          <p className="page-subtitle">View all shows, filtered or unfiltered by movie</p>
        </div>
        <Link to="/admin/shows/new" className="btn btn-primary">
          + Add Show
        </Link>
      </div>

      <MovieFilters
        filters={filters}
        onChange={setFilters}
        onReset={handleReset}
        movies={movies}
        showMovieSelect
        movieSelectLabel="Filter by movie"
      />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="loading">Loading shows...</p>
      ) : shows.length === 0 ? (
        <div className="card">
          <p>No shows found for the selected filters.</p>
        </div>
      ) : (
        <div className="table-wrap card">
          <table className="shows-table">
            <thead>
              <tr>
                <th>Movie</th>
                <th>Genre</th>
                <th>Time</th>
                <th>Seats</th>
                <th>Booked</th>
                <th>Available</th>
              </tr>
            </thead>
            <tbody>
              {shows.map((show) => {
                const booked = countBookedSeats(show);
                const total = show.totalSeats || 30;
                return (
                  <tr key={show._id}>
                    <td>{show.movieId?.title || '—'}</td>
                    <td>{show.movieId?.genre || '—'}</td>
                    <td>{show.time}</td>
                    <td>{total}</td>
                    <td>{booked}</td>
                    <td>{total - booked}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="shows-count">{shows.length} show(s) found</p>
        </div>
      )}
    </div>
  );
}
