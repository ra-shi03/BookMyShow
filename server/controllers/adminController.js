const mongoose = require('mongoose');
const Movie = require('../models/Movie');
const Show = require('../models/Show');
const { generateSeats } = require('../utils/seatHelpers');
const { buildMovieFilter } = require('../utils/movieFilters');

async function createMovie(req, res, next) {
  try {
    const { title, description, duration, genre, releaseDate, cast, language } = req.body;

    if (!title || !description || !genre || !language || !releaseDate) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: ['title, description, genre, language, and releaseDate are required'],
      });
    }

    if (duration === undefined || !Number.isInteger(Number(duration)) || Number(duration) <= 0) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: ['duration must be a positive integer'],
      });
    }

    if (!Array.isArray(cast) || cast.length === 0) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: ['cast must be a non-empty array'],
      });
    }

    const movie = await Movie.create({
      title,
      description,
      duration: Number(duration),
      genre,
      releaseDate,
      cast,
      language,
    });

    res.status(201).json(movie);
  } catch (err) {
    next(err);
  }
}

async function listMovies(req, res, next) {
  try {
    const filter = buildMovieFilter(req.query);
    const movies = await Movie.find(filter).sort({ createdAt: -1 });
    res.json(movies);
  } catch (err) {
    next(err);
  }
}

async function createShow(req, res, next) {
  try {
    const { movieId, time, totalSeats = 30 } = req.body;

    if (!movieId || !time) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: ['movieId and time are required'],
      });
    }

    if (!mongoose.Types.ObjectId.isValid(movieId)) {
      return res.status(400).json({ message: 'Invalid movieId format' });
    }

    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const seatCount = Number(totalSeats) || 30;
    const show = await Show.create({
      movieId,
      time,
      totalSeats: seatCount,
      seats: generateSeats(seatCount),
    });

    const populated = await Show.findById(show._id).populate('movieId', 'title');
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
}

async function listShows(req, res, next) {
  try {
    const { movieId } = req.query;
    const filter = {};

    if (movieId) {
      if (!mongoose.Types.ObjectId.isValid(movieId)) {
        return res.status(400).json({ message: 'Invalid movieId format' });
      }
      filter.movieId = movieId;
    } else {
      const movieFilter = buildMovieFilter(req.query);
      if (Object.keys(movieFilter).length > 0) {
        const movies = await Movie.find(movieFilter).select('_id');
        if (movies.length === 0) {
          return res.json([]);
        }
        filter.movieId = { $in: movies.map((m) => m._id) };
      }
    }

    const shows = await Show.find(filter)
      .populate('movieId', 'title genre language duration')
      .sort({ createdAt: -1 });

    res.json(shows);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createMovie,
  listMovies,
  createShow,
  listShows,
};
