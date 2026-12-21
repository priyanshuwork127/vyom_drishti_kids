const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const seedInitialData = require('./utils/seedInitialData');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const kidRoutes = require('./routes/kid');
const catalogRoutes = require('./routes/catalog');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://vyom-drishti-kids.vercel.app"
  ],
  credentials: true
}));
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
app.use('/api/catalog', catalogRoutes);

async function startServer() {
  try {
    const connected = await connectDB();

    if (!connected) {
      throw new Error('MongoDB connection failed. Server cannot start.');
    }

    await seedInitialData();

    app.listen(PORT, () => {
      console.log(`[API] Vyom Drishti server running on http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error('[API] Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
