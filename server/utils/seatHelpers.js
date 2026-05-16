const LOCK_DURATION_MS = 2 * 60 * 1000;

function generateSeats(totalSeats = 30) {
  return Array.from({ length: totalSeats }, (_, i) => ({
    seatNumber: i + 1,
    isBooked: false,
    lockedBy: null,
    lockExpiry: null,
  }));
}

function isLockExpired(lockExpiry) {
  if (!lockExpiry) return true;
  return new Date(lockExpiry) <= new Date();
}

function releaseExpiredLocks(show) {
  let changed = false;
  show.seats.forEach((seat) => {
    if (!seat.isBooked && seat.lockedBy && isLockExpired(seat.lockExpiry)) {
      seat.lockedBy = null;
      seat.lockExpiry = null;
      changed = true;
    }
  });
  return changed;
}

function getSeatByNumber(show, seatNumber) {
  return show.seats.find((s) => s.seatNumber === seatNumber);
}

function validateSeatRange(seatNumbers, totalSeats = 30) {
  const invalid = seatNumbers.filter((n) => !Number.isInteger(n) || n < 1 || n > totalSeats);
  return invalid;
}

function isSeatAvailableForUser(seat, userId) {
  if (seat.isBooked) return false;
  if (!seat.lockedBy) return true;
  if (isLockExpired(seat.lockExpiry)) return true;
  return seat.lockedBy === userId;
}

function isSeatLockedByOther(seat, userId) {
  if (seat.isBooked) return false;
  if (!seat.lockedBy) return false;
  if (isLockExpired(seat.lockExpiry)) return false;
  return seat.lockedBy !== userId;
}

module.exports = {
  LOCK_DURATION_MS,
  generateSeats,
  isLockExpired,
  releaseExpiredLocks,
  getSeatByNumber,
  validateSeatRange,
  isSeatAvailableForUser,
  isSeatLockedByOther,
};
