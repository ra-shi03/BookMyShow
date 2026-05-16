require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const userRoutes = require('./routes/userRoutes');
const errorHandler = require('./middleware/errorHandler');
const Show = require('./models/Show');
const { releaseExpiredLocks } = require('./utils/seatHelpers');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'BookMyShow Lite+++' });
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', userRoutes);

app.use(errorHandler);

async function expireLocksJob() {
  try {
    const shows = await Show.find({
      'seats.lockedBy': { $ne: null },
    });
    for (const show of shows) {
      if (releaseExpiredLocks(show)) {
        await show.save();
      }
    }
  } catch (err) {
    console.error('Lock expiry job error:', err.message);
  }
}

mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bookmyshow_lite')
  .then(() => {
    console.log('MongoDB connected');
    setInterval(expireLocksJob, 30000);
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
