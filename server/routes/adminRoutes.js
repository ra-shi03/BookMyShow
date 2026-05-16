const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const {
  createMovie,
  listMovies,
  createShow,
  listShows,
} = require('../controllers/adminController');

const router = express.Router();

router.use(authenticate, authorize('admin'));

router.post('/movies', createMovie);
router.get('/movies', listMovies);
router.post('/shows', createShow);
router.get('/shows', listShows);

module.exports = router;
