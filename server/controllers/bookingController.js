const mongoose = require('mongoose');
const Show = require('../models/Show');
const Movie = require('../models/Movie');
const Booking = require('../models/Booking');
const { calculateTotalPrice, getPriceBreakdown } = require('../utils/pricing');
const {
  releaseExpiredLocks,
  getSeatByNumber,
  validateSeatRange,
  isSeatLockedByOther,
  isLockExpired,
} = require('../utils/seatHelpers');

async function createBooking(req, res, next) {
  try {
    const { showId, seats } = req.body;
    const userId = req.user.userId;

    if (!Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ message: 'seats array must not be empty' });
    }

    if (!showId || !mongoose.Types.ObjectId.isValid(showId)) {
      return res.status(404).json({ message: 'Show not found' });
    }

    const show = await Show.findById(showId);
    if (!show) {
      return res.status(404).json({ message: 'Show not found' });
    }

    const invalidSeats = validateSeatRange(seats, show.totalSeats);
    if (invalidSeats.length > 0) {
      return res.status(400).json({
        message: 'Invalid seat numbers. Seats must be between 1 and 30',
        invalidSeats,
      });
    }

    const conflicts = [];

    for (const seatNumber of seats) {
      const seat = getSeatByNumber(show, seatNumber);
      if (!seat) {
        conflicts.push({ seatNumber, reason: 'not_found' });
        continue;
      }
      if (seat.isBooked) {
        conflicts.push({ seatNumber, reason: 'already_booked' });
        continue;
      }
      if (seat.lockedBy === userId && isLockExpired(seat.lockExpiry)) {
        conflicts.push({ seatNumber, reason: 'lock_expired' });
        continue;
      }
      if (isSeatLockedByOther(seat, userId)) {
        conflicts.push({ seatNumber, reason: 'locked_by_other' });
        continue;
      }
      const canBook =
        (!seat.lockedBy && !seat.isBooked) ||
        (seat.lockedBy === userId && !isLockExpired(seat.lockExpiry));
      if (!canBook) {
        conflicts.push({ seatNumber, reason: 'unavailable' });
      }
    }

    if (conflicts.length > 0) {
      const lockedByOther = conflicts.filter((c) => c.reason === 'locked_by_other');
      return res.status(409).json({
        message: lockedByOther.length
          ? 'One or more seats are temporarily held by another user'
          : 'Booking failed due to seat conflicts',
        conflictingSeats: conflicts.map((c) => c.seatNumber),
        details: conflicts,
      });
    }

    releaseExpiredLocks(show);

    const totalPrice = calculateTotalPrice(seats);

    for (const seatNumber of seats) {
      const seat = getSeatByNumber(show, seatNumber);
      if (seat.isBooked) {
        return res.status(409).json({
          message: 'Seat was just booked by another user',
          conflictingSeats: [seatNumber],
        });
      }
      seat.isBooked = true;
      seat.lockedBy = null;
      seat.lockExpiry = null;
    }

    await show.save();

    const booking = await Booking.create({
      showId,
      movieId: show.movieId,
      userId,
      seats,
      totalPrice,
    });

    const movie = await Movie.findById(show.movieId);

    res.status(201).json({
      booking,
      movie: movie ? { title: movie.title } : null,
      show: { time: show.time },
      priceBreakdown: getPriceBreakdown(seats),
      totalPrice,
    });
  } catch (err) {
    next(err);
  }
}

async function getMyBookings(req, res, next) {
  try {
    const userId = req.user.userId;

    const bookings = await Booking.find({ userId })
      .populate('movieId', 'title genre duration language')
      .populate('showId', 'time')
      .sort({ bookedAt: -1 });

    const enriched = bookings.map((b) => ({
      ...b.toObject(),
      priceBreakdown: getPriceBreakdown(b.seats),
    }));

    res.json(enriched);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createBooking,
  getMyBookings,
};
