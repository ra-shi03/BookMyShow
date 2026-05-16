import { getSeatPrice } from '../api';
import './SeatGrid.css';

const ROWS = [
  { label: 'Row A (Standard) — ₹150', range: [1, 10] },
  { label: 'Row B (Premium) — ₹180', range: [11, 20] },
  { label: 'Row C (VIP) — ₹200', range: [21, 30] },
];

export default function SeatGrid({
  seats = [],
  selectedSeats = [],
  userId,
  onToggleSeat,
}) {
  const getSeatState = (seat) => {
    if (seat.isBooked) return 'booked';
    if (seat.lockedBy && seat.lockedBy !== userId) {
      const expired = seat.lockExpiry && new Date(seat.lockExpiry) <= new Date();
      if (!expired) return 'locked';
    }
    if (selectedSeats.includes(seat.seatNumber)) return 'selected';
    return 'available';
  };

  const renderSeat = (seatNumber) => {
    const seat = seats.find((s) => s.seatNumber === seatNumber) || {
      seatNumber,
      isBooked: false,
      lockedBy: null,
    };
    const state = getSeatState(seat);
    const disabled = state === 'booked' || state === 'locked';

    return (
      <button
        key={seatNumber}
        type="button"
        className={`seat seat--${state}`}
        disabled={disabled}
        onClick={() => !disabled && onToggleSeat(seatNumber)}
        aria-label={`Seat ${seatNumber} ${state}`}
        title={`Seat ${seatNumber}`}
      >
        {seatNumber}
      </button>
    );
  };

  return (
    <div className="seat-grid-container">
      <div className="screen-label">SCREEN</div>
      <div className="seat-legend">
        <span className="legend-item legend-available">Available</span>
        <span className="legend-item legend-selected">Selected</span>
        <span className="legend-item legend-booked">Booked</span>
        <span className="legend-item legend-locked">Locked</span>
      </div>

      {ROWS.map((row) => (
        <div key={row.label} className="seat-row-group">
          <p className="row-label">{row.label}</p>
          <div className="seat-row">
            {Array.from({ length: row.range[1] - row.range[0] + 1 }, (_, i) =>
              renderSeat(row.range[0] + i)
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function calculateSelectedTotal(selectedSeats) {
  return selectedSeats.reduce((sum, n) => sum + getSeatPrice(n), 0);
}
