# BookMyShow Lite+++

Full-stack movie ticket booking platform built with the MERN stack (MongoDB, Express, React, Node.js).

## Project Setup

### Prerequisites

- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas connection string)

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MONGODB_URI if needed
npm run dev
```

Server runs at `http://localhost:5000`

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Client runs at `http://localhost:5173` (proxies `/api` to the backend)

### 3. Using the app

1. Switch to **Admin Mode** in the navbar to add movies and shows.
2. Switch to **User Mode**, set your User ID (default `user_001`), browse movies, select seats, and book.
3. Admin does not book seats — only manages catalogue data.

## API Endpoints

### Admin (header: `x-role: admin`)

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/admin/movies` | Create a movie |
| GET | `/api/admin/movies` | List all movies (`?search=`, `?genre=`, `?language=` optional) |
| POST | `/api/admin/shows` | Create a show (30 seats auto-generated) |
| GET | `/api/admin/shows` | List shows (`?movieId=`, `?search=`, `?genre=`, `?language=` optional) |
### User / Public

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/movies` | List all movies (`?search=`, `?genre=`, `?language=` optional) |
| GET | `/api/movies/:id` | Movie details |
| GET | `/api/shows/:movieId` | Shows for a movie |
| GET | `/api/shows/detail/:showId` | Show with live seat map |
| POST | `/api/seats/lock` | Lock seats for 2 minutes |
| POST | `/api/book` | Confirm booking |
| GET | `/api/bookings/:userId` | User booking history |

## Seat Pricing (backend only)

| Seats | Row | Price |
|-------|-----|-------|
| 1–10 | A (Standard) | ₹150 |
| 11–20 | B (Premium) | ₹180 |
| 21–30 | C (VIP) | ₹200 |

## Assumptions

- Authentication uses a simple **role toggle** in the UI and `x-role: admin` header for admin APIs (no JWT).
- `userId` is a plain string provided in the navbar and request body (e.g. `user_001`).
- `GET /api/shows/detail/:showId` is added so the seat map can refresh live state (not in original spec list but required for UI).
- Lock expiry is handled **lazily** on API requests and via a **30s background job**.
- Frontend displays a **2-minute countdown** after a successful lock (bonus feature).

## Known Issues

- None at submission time. Ensure MongoDB is running before starting the server.

## Tech Stack

- **Frontend:** React 18, React Router, Vite, responsive CSS
- **Backend:** Node.js, Express, Mongoose (MVC structure)
- **Database:** MongoDB
