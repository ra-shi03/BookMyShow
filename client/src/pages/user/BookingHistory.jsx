import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { userApi } from '../../api';
import './BookingHistory.css';

export default function BookingHistory() {
  const { user } = useApp();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    userApi
      .getMyBookings()
      .then(setBookings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="loading">Loading bookings...</p>;
  if (error) return <div className="alert alert-error">{error}</div>;

  return (
    <div>
      <h1 className="page-title">My Bookings</h1>
      <p className="page-subtitle">Booking history for {user?.name}</p>

      {bookings.length === 0 ? (
        <div className="card">
          <p>No bookings yet.</p>
          <Link to="/movies" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Browse Movies
          </Link>
        </div>
      ) : (
        <div className="booking-history-list">
          {bookings.map((b) => (
            <article key={b._id} className="card booking-history-card">
              <h3>{b.movieId?.title || 'Movie'}</h3>
              <p className="booking-meta">
                {b.showId?.time} · Seats: {b.seats.join(', ')}
              </p>
              <p className="booking-date">
                {new Date(b.bookedAt).toLocaleString()}
              </p>
              {b.priceBreakdown && (
                <ul className="price-breakdown-list">
                  {b.priceBreakdown.map((item) => (
                    <li key={item.seatNumber}>
                      Seat {item.seatNumber} ({item.category}): ₹{item.price}
                    </li>
                  ))}
                </ul>
              )}
              <p className="booking-total-line">
                <strong>Total: ₹{b.totalPrice}</strong>
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
