require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const seedInitialData = require('./utils/seedInitialData');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const kidRoutes = require('./routes/kid');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (_req, res) => {
  res.json({ message: 'Welcome to Vyom Drishti API' });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'vyom-drishti-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/kid', kidRoutes);

async function startServer() {
  const connected = await connectDB();
  if (connected) {
    await seedInitialData();
  }
  app.listen(PORT, () => {
    console.log(`[API] Vyom Drishti server running on http://localhost:${PORT}`);
  });
}

startServer();
