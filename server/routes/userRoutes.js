const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { getAllMovies, getMovieById, getShowsByMovieId } = require('../controllers/movieController');
const { lockSeats, getShowSeats } = require('../controllers/seatController');
const { createBooking, getMyBookings } = require('../controllers/bookingController');

const router = express.Router();

router.get('/movies', getAllMovies);
router.get('/movies/:id', getMovieById);
router.get('/shows/detail/:showId', getShowSeats);
router.get('/shows/:movieId', getShowsByMovieId);

router.post('/seats/lock', authenticate, authorize('user'), lockSeats);
router.post('/book', authenticate, authorize('user'), createBooking);
router.get('/bookings/me', authenticate, authorize('user'), getMyBookings);

module.exports = router;
