import './MovieFilters.css';

export const EMPTY_FILTERS = {
  search: '',
  genre: '',
  language: '',
  movieId: '',
};

export default function MovieFilters({
  filters,
  onChange,
  onReset,
  movies = [],
  showMovieSelect = false,
  movieSelectLabel = 'Filter by movie',
}) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onChange({ ...filters, [name]: value });
  };

  return (
    <div className="movie-filters card">
      <div className="movie-filters-row">
        <div className="form-group filter-search">
          <label htmlFor="search">Search by title</label>
          <input
            id="search"
            name="search"
            type="search"
            placeholder="e.g. Avengers"
            value={filters.search}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label htmlFor="genre">Genre</label>
          <input
            id="genre"
            name="genre"
            type="text"
            placeholder="e.g. Action"
            value={filters.genre}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label htmlFor="language">Language</label>
          <input
            id="language"
            name="language"
            type="text"
            placeholder="e.g. English"
            value={filters.language}
            onChange={handleChange}
          />
        </div>
      </div>

      {showMovieSelect && (
        <div className="form-group filter-movie-select">
          <label htmlFor="movieId">{movieSelectLabel}</label>
          <select id="movieId" name="movieId" value={filters.movieId} onChange={handleChange}>
            <option value="">All movies</option>
            {movies.map((m) => (
              <option key={m._id} value={m._id}>
                {m.title}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="filter-actions">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onReset}>
          Clear filters
        </button>
      </div>
    </div>
  );
}
