const mongoose = require('mongoose');
const Movie = require('../models/Movie');
const Show = require('../models/Show');
const { releaseExpiredLocks } = require('../utils/seatHelpers');
const { buildMovieFilter } = require('../utils/movieFilters');

async function getAllMovies(req, res, next) {
  try {
    const filter = buildMovieFilter(req.query);
    const movies = await Movie.find(filter).sort({ createdAt: -1 });
    res.json(movies);
  } catch (err) {
    next(err);
  }
}

async function getMovieById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid movie ID format' });
    }

    const movie = await Movie.findById(id);
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    res.json(movie);
  } catch (err) {
    next(err);
  }
}

async function getShowsByMovieId(req, res, next) {
  try {
    const { movieId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(movieId)) {
      return res.status(400).json({ message: 'Invalid movie ID format' });
    }

    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const shows = await Show.find({ movieId });

    for (const show of shows) {
      if (releaseExpiredLocks(show)) {
        await show.save();
      }
    }

    const refreshed = await Show.find({ movieId }).select('-__v');
    res.json(refreshed);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllMovies,
  getMovieById,
  getShowsByMovieId,
};
