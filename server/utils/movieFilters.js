function buildMovieFilter(query = {}) {
  const { search, genre, language } = query;
  const filter = {};

  if (search && String(search).trim()) {
    filter.title = { $regex: String(search).trim(), $options: 'i' };
  }

  if (genre && String(genre).trim()) {
    filter.genre = { $regex: String(genre).trim(), $options: 'i' };
  }

  if (language && String(language).trim()) {
    filter.language = { $regex: String(language).trim(), $options: 'i' };
  }

  return filter;
}

module.exports = { buildMovieFilter };
