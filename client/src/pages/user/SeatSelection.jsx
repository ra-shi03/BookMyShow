import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { userApi } from '../../api';
import { useApp } from '../../context/AppContext';
import SeatGrid, { calculateSelectedTotal } from '../../components/SeatGrid';
import './SeatSelection.css';

const LOCK_MS = 2 * 60 * 1000;

export default function SeatSelection() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const { userId, setLastBooking } = useApp();

  const [show, setShow] = useState(null);
  const [movie, setMovie] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');
  const [lockExpiry, setLockExpiry] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const [seatsLocked, setSeatsLocked] = useState(false);
  const bookingInProgress = useRef(false);

  const fetchShow = useCallback(() => {
    return userApi.getShow(showId).then((data) => {
      setShow(data);
      if (data.movieId?.title) {
        setMovie(data.movieId);
      } else if (data.movieId) {
        return userApi.getMovie(data.movieId._id || data.movieId).then(setMovie);
      }
    });
  }, [showId]);

  useEffect(() => {
    fetchShow()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [fetchShow]);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchShow().catch(() => {});
    }, 10000);
    return () => clearInterval(interval);
  }, [fetchShow]);

  useEffect(() => {
    if (!lockExpiry) {
      setCountdown(null);
      return;
    }

    const tick = () => {
      const remaining = new Date(lockExpiry) - Date.now();
      if (remaining <= 0) {
        setCountdown(0);
        setSeatsLocked(false);
        setLockExpiry(null);
        setError('Your seat lock has expired. Please select seats again.');
        return;
      }
      setCountdown(Math.ceil(remaining / 1000));
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [lockExpiry]);

  const toggleSeat = (seatNumber) => {
    if (seatsLocked) return;
    setError('');
    setSelectedSeats((prev) =>
      prev.includes(seatNumber) ? prev.filter((n) => n !== seatNumber) : [...prev, seatNumber].sort((a, b) => a - b)
    );
  };

  const handleBook = async () => {
    if (selectedSeats.length === 0 || bookingInProgress.current) return;
    bookingInProgress.current = true;
    setBooking(true);
    setError('');

    try {
      const lockResult = await userApi.lockSeats({
        showId,
        seats: selectedSeats,
      });

      setSeatsLocked(true);
      setLockExpiry(lockResult.lockExpiry || new Date(Date.now() + LOCK_MS).toISOString());

      const bookResult = await userApi.book({
        showId,
        seats: selectedSeats,
      });

      setLastBooking(bookResult);
      navigate('/booking/confirmation');
    } catch (err) {
      const conflicting = err.data?.unavailableSeats || err.data?.conflictingSeats;
      if (conflicting?.length) {
        setError(
          `${err.message}. Conflicting seats: ${conflicting.join(', ')}`
        );
      } else {
        setError(err.message || 'Booking failed');
      }
      setSeatsLocked(false);
      setLockExpiry(null);
      fetchShow();
    } finally {
      setBooking(false);
      bookingInProgress.current = false;
    }
  };

  const total = calculateSelectedTotal(selectedSeats);

  if (loading) return <p className="loading">Loading seat map...</p>;
  if (error && !show) return <div className="alert alert-error">{error}</div>;
  if (!show) return null;

  return (
    <div className="seat-selection-page">
      <Link to={`/movies/${movie?._id || show.movieId?._id}`} className="back-link">
        ← Back to shows
      </Link>

      <div className="seat-header card">
        <h1 className="page-title">{movie?.title || 'Select Seats'}</h1>
        <p className="show-info">
          Show time: <strong>{show.time}</strong>
        </p>
        {countdown !== null && countdown > 0 && (
          <p className="lock-timer">
            Lock expires in: <strong>{Math.floor(countdown / 60)}:{String(countdown % 60).padStart(2, '0')}</strong>
          </p>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <SeatGrid
        seats={show.seats}
        selectedSeats={selectedSeats}
        userId={userId}
        onToggleSeat={toggleSeat}
      />

      <div className="booking-panel card">
        <div className="booking-summary">
          <p>
            Selected: <strong>{selectedSeats.length ? selectedSeats.join(', ') : 'None'}</strong>
          </p>
          <p className="booking-total">
            Total: <strong>₹{total}</strong>
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary book-btn"
          disabled={selectedSeats.length === 0 || booking}
          onClick={handleBook}
        >
          {booking ? 'Processing...' : 'Book Now'}
        </button>
        <p className="book-hint">Locks seats for 2 minutes, then confirms booking.</p>
      </div>
    </div>
  );
}
