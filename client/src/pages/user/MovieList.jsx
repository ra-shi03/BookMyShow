import { useCallback, useEffect, useState } from 'react';
import { userApi } from '../../api';
import MovieCard from '../../components/MovieCard';
import MovieFilters, { EMPTY_FILTERS } from '../../components/MovieFilters';

export default function MovieList() {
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

    userApi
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
      <h1 className="page-title">Now Showing</h1>
      <p className="page-subtitle">Pick a movie to view shows and book tickets</p>

      <MovieFilters
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(EMPTY_FILTERS)}
      />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="loading">Loading movies...</p>
      ) : movies.length === 0 ? (
        <div className="card">
          <p>No movies match your search. Try adjusting the filters.</p>
        </div>
      ) : (
        <>
          <p className="results-count">{movies.length} movie(s) found</p>
          <div className="card-grid">
            {movies.map((movie) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
