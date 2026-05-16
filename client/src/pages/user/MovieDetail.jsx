import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { userApi } from '../../api';
import './MovieDetail.css';

export default function MovieDetail() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([userApi.getMovie(id), userApi.getShows(id)])
      .then(([m, s]) => {
        setMovie(m);
        setShows(s);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="loading">Loading...</p>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!movie) return null;

  return (
    <div className="movie-detail">
      <Link to="/movies" className="back-link">
        ← Back to movies
      </Link>

      <div className="card movie-detail-card">
        <h1 className="page-title">{movie.title}</h1>
        <div className="movie-detail-meta">
          <span>{movie.genre}</span>
          <span>{movie.duration} min</span>
          <span>{movie.language}</span>
          <span>{new Date(movie.releaseDate).toLocaleDateString()}</span>
        </div>
        <p className="movie-description">{movie.description}</p>
        <p className="movie-cast">
          <strong>Cast:</strong> {movie.cast.join(', ')}
        </p>
      </div>

      <h2 className="section-title">Available Shows</h2>
      {shows.length === 0 ? (
        <div className="card">
          <p>No shows scheduled for this movie yet.</p>
        </div>
      ) : (
        <div className="show-list">
          {shows.map((show) => (
            <Link
              key={show._id}
              to={`/shows/${show._id}/seats`}
              className="card show-card"
            >
              <span className="show-time">{show.time}</span>
              <span className="show-seats">
                {show.seats.filter((s) => !s.isBooked).length} seats left
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
