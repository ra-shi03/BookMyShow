import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import MovieList from './pages/user/MovieList';
import MovieDetail from './pages/user/MovieDetail';
import SeatSelection from './pages/user/SeatSelection';
import BookingConfirmation from './pages/user/BookingConfirmation';
import BookingHistory from './pages/user/BookingHistory';
import AdminMovies from './pages/admin/AdminMovies';
import AdminAddMovie from './pages/admin/AdminAddMovie';
import AdminAddShow from './pages/admin/AdminAddShow';
import AdminShows from './pages/admin/AdminShows';
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';

function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/movies" element={<MovieList />} />
          <Route path="/movies/:id" element={<MovieDetail />} />
          <Route
            path="/shows/:showId/seats"
            element={
              <ProtectedRoute roles={['user']}>
                <SeatSelection />
              </ProtectedRoute>
            }
          />
          <Route
            path="/booking/confirmation"
            element={
              <ProtectedRoute roles={['user']}>
                <BookingConfirmation />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute roles={['user']}>
                <BookingHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminMovies />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/movies/new"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminAddMovie />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/shows"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminShows />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/shows/new"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminAddShow />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
