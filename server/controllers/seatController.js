const mongoose = require('mongoose');
const Show = require('../models/Show');
const {
  LOCK_DURATION_MS,
  releaseExpiredLocks,
  getSeatByNumber,
  validateSeatRange,
  isSeatLockedByOther,
} = require('../utils/seatHelpers');

async function lockSeats(req, res, next) {
  try {
    const { showId, seats } = req.body;
    const userId = req.user.userId;

    if (!Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ message: 'seats array must not be empty' });
    }

    if (!showId || !mongoose.Types.ObjectId.isValid(showId)) {
      return res.status(400).json({ message: 'Invalid showId' });
    }

    const show = await Show.findById(showId);
    if (!show) {
      return res.status(404).json({ message: 'Show not found' });
    }

    releaseExpiredLocks(show);

    const invalidSeats = validateSeatRange(seats, show.totalSeats);
    if (invalidSeats.length > 0) {
      return res.status(400).json({
        message: 'Invalid seat numbers',
        invalidSeats,
      });
    }

    const unavailable = [];

    for (const seatNumber of seats) {
      const seat = getSeatByNumber(show, seatNumber);
      if (!seat) {
        unavailable.push({ seatNumber, reason: 'not_found' });
        continue;
      }
      if (seat.isBooked) {
        unavailable.push({ seatNumber, reason: 'booked' });
        continue;
      }
      if (isSeatLockedByOther(seat, userId)) {
        unavailable.push({ seatNumber, reason: 'locked_by_other' });
      }
    }

    if (unavailable.length > 0) {
      return res.status(409).json({
        message: 'Some seats are unavailable',
        unavailableSeats: unavailable.map((u) => u.seatNumber),
        details: unavailable,
      });
    }

    const lockExpiry = new Date(Date.now() + LOCK_DURATION_MS);

    for (const seatNumber of seats) {
      const seat = getSeatByNumber(show, seatNumber);
      seat.lockedBy = userId;
      seat.lockExpiry = lockExpiry;
    }

    await show.save();

    res.json({
      message: 'Seats locked successfully',
      showId,
      seats,
      userId,
      lockExpiry,
      lockDurationMinutes: 2,
    });
  } catch (err) {
    next(err);
  }
}

async function getShowSeats(req, res, next) {
  try {
    const { showId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(showId)) {
      return res.status(400).json({ message: 'Invalid showId' });
    }

    const show = await Show.findById(showId).populate('movieId', 'title');
    if (!show) {
      return res.status(404).json({ message: 'Show not found' });
    }

    releaseExpiredLocks(show);
    await show.save();

    res.json(show);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  lockSeats,
  getShowSeats,
};
