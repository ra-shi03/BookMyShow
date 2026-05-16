const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema(
  {
    seatNumber: { type: Number, required: true },
    isBooked: { type: Boolean, default: false },
    lockedBy: { type: String, default: null },
    lockExpiry: { type: Date, default: null },
  },
  { _id: false }
);

const showSchema = new mongoose.Schema(
  {
    movieId: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
    time: { type: String, required: true },
    totalSeats: { type: Number, required: true, default: 30 },
    seats: [seatSchema],
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model('Show', showSchema);
