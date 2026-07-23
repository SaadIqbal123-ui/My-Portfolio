require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initPool } = require('./db');

const projectsRouter = require('./routes/projects');
const contactRouter = require('./routes/contact');
const authRouter = require('./routes/auth');
const profileRouter = require('./routes/profile');
const certificationsRouter = require('./routes/certifications');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'https://msiportfolio.netlify.app',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/projects', projectsRouter);
app.use('/api/contact', contactRouter);
app.use('/api/auth', authRouter);
app.use('/api/profile', profileRouter);
app.use('/api/certifications', certificationsRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server after DB pool is ready (Graceful start)
initPool()
  .then(() => {
    console.log('✅ PostgreSQL Cloud Connection Initialized');
  })
  .catch((err) => {
    console.error('❌ CRITICAL: Database Connection Failed:', err.message);
    console.error('The server will continue to run, but DB features will be unavailable.');
  })
  .finally(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  });
