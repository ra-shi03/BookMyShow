import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import './Home.css';

export default function Home() {
  const { isAuthenticated, isAdmin } = useApp();

  return (
    <div className="home-page">
      <section className="hero">
        <h1 className="hero-title">BookMyShow Lite+++</h1>
        <p className="hero-subtitle">
          Book movie tickets online — browse shows, pick your seats, and confirm in seconds.
        </p>
        <div className="hero-actions">
          {!isAuthenticated ? (
            <>
              {/* <Link to="/login" className="btn btn-primary">
                Login
              </Link>
              <Link to="/signup" className="btn btn-secondary">
                Sign Up
              </Link> */}
              <Link to="/movies" className="btn btn-secondary">
                Browse Movies
              </Link>
            </>
          ) : isAdmin ? (
            <>
              <Link to="/admin" className="btn btn-primary">
                Admin Dashboard
              </Link>
              <Link to="/admin/movies/new" className="btn btn-secondary">
                Add Movie
              </Link>
            </>
          ) : (
            <>
              <Link to="/movies" className="btn btn-primary">
                Browse Movies
              </Link>
              <Link to="/bookings" className="btn btn-secondary">
                My Bookings
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="features card-grid">
        <div className="card feature-card">
          <h3>30-Seat Shows</h3>
          <p>Standard, Premium & VIP pricing tiers per row.</p>
        </div>
        <div className="card feature-card">
          <h3>Seat Locking</h3>
          <p>2-minute hold while you complete your booking.</p>
        </div>
        <div className="card feature-card">
          <h3>Real-time State</h3>
          <p>See available, locked, and booked seats live.</p>
        </div>
      </section>
    </div>
  );
}
