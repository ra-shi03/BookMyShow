import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import './BookingConfirmation.css';

export default function BookingConfirmation() {
  const { lastBooking } = useApp();

  if (!lastBooking) {
    return (
      <div className="card">
        <p>No booking to display.</p>
        <Link to="/movies" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Browse Movies
        </Link>
      </div>
    );
  }

  const { booking, movie, show, priceBreakdown, totalPrice } = lastBooking;

  return (
    <div className="confirmation-page">
      <div className="alert alert-success">Booking confirmed successfully!</div>

      <div className="card">
        <h1 className="page-title">Booking Summary</h1>
        <div className="confirmation-details">
          <p>
            <strong>Movie:</strong> {movie?.title || '—'}
          </p>
          <p>
            <strong>Show:</strong> {show?.time || '—'}
          </p>
          <p>
            <strong>Seats:</strong> {booking.seats.join(', ')}
          </p>
          <p>
            <strong>Booked at:</strong>{' '}
            {new Date(booking.bookedAt).toLocaleString()}
          </p>
        </div>

        <h2 className="section-title">Price Breakdown</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Seat</th>
                <th>Row</th>
                <th>Category</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {priceBreakdown?.map((item) => (
                <tr key={item.seatNumber}>
                  <td>{item.seatNumber}</td>
                  <td>{item.row}</td>
                  <td>{item.category}</td>
                  <td>₹{item.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="confirmation-total">
          <strong>Total Amount: ₹{totalPrice}</strong>
        </p>

        <div className="confirmation-actions">
          <Link to="/bookings" className="btn btn-primary">
            View My Bookings
          </Link>
          <Link to="/movies" className="btn btn-secondary">
            Book More
          </Link>
        </div>
      </div>
    </div>
  );
}
