const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Fail fast if required environment variables are missing. No insecure
// fallbacks — a missing secret should stop the server, not silently run
// with a hardcoded default that ends up in every deployment.
const REQUIRED_ENV_VARS = ['JWT_SECRET', 'MONGODB_URI'];
const missingEnvVars = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);

if (missingEnvVars.length > 0) {
  console.error(`Missing required environment variable(s): ${missingEnvVars.join(', ')}`);
  console.error('Set them in your .env file before starting the server. See .env.example.');
  process.exit(1);
}

const app = express();

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/api', limiter);

// CORS configuration - Allow all origins for development
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parse JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware (for debugging)
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

// IMPORTANT: mongoose.connection is an EventEmitter. The .catch() above only
// handles the *initial* connection attempt — it does NOT catch errors that
// happen later on the live connection (a brief network hiccup, the local
// mongod pausing, a replica set stepdown, etc.). If an 'error' event fires
// on this connection with no listener attached, Node's default EventEmitter
// behavior is to throw it as an uncaught exception, which kills the entire
// process. That's almost certainly why the server was dying a couple of
// minutes into normal use: nothing was crashing on purpose, an ordinary
// connection blip had nowhere to go but to crash the whole app.
mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error (post-connect):', err.message);
});

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected — mongoose will attempt to reconnect automatically.');
});

mongoose.connection.on('reconnected', () => {
  console.log('MongoDB reconnected.');
});

// Defensive backstop: log unexpected errors instead of letting them crash
// the process silently. This does not replace fixing the root cause of a
// given error — it just makes sure one unhandled rejection somewhere else
// in the app can't take down the whole API the way the missing listener
// above did.
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
});

// Import routes
const patientRoutes = require('./routes/patientRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const invoiceRoutes = require('./routes/invoiceRoutes');
const cancellationRoutes = require('./routes/cancellationRoutes');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/cancellations', cancellationRoutes);
app.use('/api/users', userRoutes);

// Test route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({ message: err.message });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.url} not found` });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Test the API at: http://localhost:${PORT}/api/health`);
});