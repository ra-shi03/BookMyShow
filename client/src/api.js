import { toQueryString } from './utils/queryString';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'bms_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(url, options = {}) {
  const { headers: customHeaders, ...rest } = options;
  const res = await fetch(`${API_BASE}${url}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...customHeaders,
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(data.message || 'Request failed');
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const authApi = {
  signup: (body) =>
    request('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
};

export const userApi = {
  getMovies: (filters = {}) => request(`/movies${toQueryString(filters)}`),
  getMovie: (id) => request(`/movies/${id}`),
  getShows: (movieId) => request(`/shows/${movieId}`),
  getShow: (showId) => request(`/shows/detail/${showId}`),
  lockSeats: (body) =>
    request('/seats/lock', { method: 'POST', body: JSON.stringify(body) }),
  book: (body) => request('/book', { method: 'POST', body: JSON.stringify(body) }),
  getMyBookings: () => request('/bookings/me'),
};

export const adminApi = {
  getMovies: (filters = {}) => request(`/admin/movies${toQueryString(filters)}`),
  createMovie: (body) =>
    request('/admin/movies', { method: 'POST', body: JSON.stringify(body) }),
  getShows: (filters = {}) => request(`/admin/shows${toQueryString(filters)}`),
  createShow: (body) =>
    request('/admin/shows', { method: 'POST', body: JSON.stringify(body) }),
};

export function getSeatPrice(seatNumber) {
  if (seatNumber >= 1 && seatNumber <= 10) return 150;
  if (seatNumber >= 11 && seatNumber <= 20) return 180;
  if (seatNumber >= 21 && seatNumber <= 30) return 200;
  return 0;
}
