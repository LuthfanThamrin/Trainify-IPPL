// server.js
const express = require('express');
const cors = require('cors');
const os = require('os');
require('dotenv').config();

const { sequelize, testConnection } = require('./config/Database');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Test database connection on startup
testConnection();

// Routes
const authRoutes = require('./routes/auth');
const photoRoutes = require('./routes/photoRoutes');
const quickRoutes = require('./routes/quickRoutes');
const historyRoutes = require('./routes/History');
const forgotPasswordRoutes = require('./routes/forgotPassword'); // ← TAMBAH INI

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/photo', photoRoutes);
app.use('/api/quick', quickRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/forgot-password', forgotPasswordRoutes); // ← TAMBAH INI

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    database: sequelize.authenticate() ? 'Connected' : 'Disconnected',
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me (protected)'
      },
      // ← TAMBAH INI: Forgot Password endpoints
      forgotPassword: {
        request: 'POST /api/forgot-password/request',
        reset: 'POST /api/forgot-password/reset'
      },
      analysis: {
        photo: 'POST /api/photo/analyze (protected)',
        quick: 'POST /api/quick/analyze (protected)'
      },
      history: {
        getAll: 'GET /api/history (protected)',
        getOne: 'GET /api/history/:id (protected)',
        delete: 'DELETE /api/history/:id (protected)'
      }
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: `Cannot ${req.method} ${req.path}`
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// ========================================
// GET LOCAL IP ADDRESS
// ========================================
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip internal (localhost) and non-IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

const PORT = process.env.PORT || 3000;

// ========================================
// START SERVER - LISTEN ON ALL INTERFACES!
// ========================================
app.listen(PORT, '0.0.0.0', () => {
  const localIP = getLocalIP();
  
  console.log('\n' + '='.repeat(70));
  console.log('🚀 TRAINIFY SERVER STARTED!');
  console.log('='.repeat(70));
  console.log(`📡 Local:       http://localhost:${PORT}`);
  console.log(`📱 Network:     http://${localIP}:${PORT}`);
  console.log('='.repeat(70));
  console.log(`\n✅ Mobile app use:  http://${localIP}:${PORT}`);
  console.log(`\n📍 Health check:    http://${localIP}:${PORT}/api/health`);
  console.log(`📧 Forgot Password: http://${localIP}:${PORT}/api/forgot-password/request\n`); // ← TAMBAH INI
});

module.exports = app;