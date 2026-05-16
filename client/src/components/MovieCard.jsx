import { Link } from 'react-router-dom';
import './MovieCard.css';

export default function MovieCard({ movie }) {
  return (
    <Link to={`/movies/${movie._id}`} className="movie-card">
      <div className="movie-card-poster">
        <span className="movie-card-initial">{movie.title.charAt(0)}</span>
      </div>
      <div className="movie-card-body">
        <h3 className="movie-card-title">{movie.title}</h3>
        <p className="movie-card-meta">
          <span>{movie.genre}</span>
          <span className="dot">•</span>
          <span>{movie.duration} min</span>
        </p>
        <p className="movie-card-lang">{movie.language}</p>
      </div>
    </Link>
  );
}
