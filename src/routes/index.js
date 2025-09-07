const express = require('express');
const router = express.Router();

// Import route modules
const eventRoutes = require('./events');
const studentRoutes = require('./students');
const attendanceRoutes = require('./attendance');
const feedbackRoutes = require('./feedback');
const reportRoutes = require('./reports');

// API version and welcome message
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Campus Event Management API',
    version: '1.0.0',
    endpoints: {
      events: '/api/events',
      students: '/api/students',
      attendance: '/api/attendance',
      feedback: '/api/feedback',
      reports: '/api/reports'
    },
    bonus_features: [
      'Top 3 Most Active Students',
      'Flexible Event Filtering',
      'CSV Report Export',
      'Advanced Analytics'
    ],
    tech_stack: 'Node.js + Express.js + MySQL'
  });
});

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Mount route modules
router.use('/events', eventRoutes);
router.use('/students', studentRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/feedback', feedbackRoutes);
router.use('/reports', reportRoutes);

module.exports = router;
