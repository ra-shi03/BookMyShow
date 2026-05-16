import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import './Navbar.css';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout, loading } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/login');
  };

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const userLinks = (
    <>
      <Link to="/movies" className={location.pathname.startsWith('/movies') ? 'active' : ''} onClick={closeMenu}>
        Movies
      </Link>
      <Link to="/bookings" className={location.pathname === '/bookings' ? 'active' : ''} onClick={closeMenu}>
        My Bookings
      </Link>
    </>
  );

  const adminLinks = (
    <>
      <Link to="/admin" className={location.pathname === '/admin' ? 'active' : ''} onClick={closeMenu}>
        Movies
      </Link>
      <Link
        to="/admin/movies/new"
        className={location.pathname.includes('/movies/new') ? 'active' : ''}
        onClick={closeMenu}
      >
        Add Movie
      </Link>
      <Link
        to="/admin/shows"
        className={
          location.pathname === '/admin/shows' ||
          (location.pathname.startsWith('/admin/shows') && !location.pathname.includes('/new'))
            ? 'active'
            : ''
        }
        onClick={closeMenu}
      >
        Shows
      </Link>
      <Link
        to="/admin/shows/new"
        className={location.pathname.includes('/shows/new') ? 'active' : ''}
        onClick={closeMenu}
      >
        Add Show
      </Link>
    </>
  );

  const guestLinks = (
    <>
      <Link to="/movies" className={location.pathname.startsWith('/movies') ? 'active' : ''} onClick={closeMenu}>
        Movies
      </Link>
    </>
  );

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-icon" aria-hidden="true">
            🎬
          </span>
          <span className="brand-text">BookMyShow Lite+++</span>
        </Link>

        <button
          type="button"
          className={`navbar-toggle ${menuOpen ? 'is-open' : ''}`}
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-controls="navbar-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        >
          <span />
          <span />
          <span />
        </button>

        <div id="navbar-menu" className={`navbar-menu ${menuOpen ? 'is-open' : ''}`}>
          <nav className="navbar-links">
            {!loading &&
              (isAuthenticated
                ? isAdmin
                  ? adminLinks
                  : userLinks
                : guestLinks)}
          </nav>

          <div className="navbar-actions">
            {!loading && isAuthenticated ? (
              <>
                <span className="navbar-user">
                  <span className="navbar-user-name">{user.name}</span>
                  <span className="navbar-user-role">{user.role}</span>
                </span>
                <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              !loading && (
                <>
                  <Link to="/login" className="btn btn-secondary" onClick={closeMenu}>
                    Login
                  </Link>
                  <Link to="/signup" className="btn btn-primary" onClick={closeMenu}>
                    Sign Up
                  </Link>
                </>
              )
            )}
          </div>
        </div>

        {menuOpen && (
          <button
            type="button"
            className="navbar-backdrop"
            aria-label="Close menu"
            onClick={closeMenu}
          />
        )}
      </div>
    </header>
  );
}
