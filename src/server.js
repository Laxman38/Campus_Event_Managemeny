const express = require('express');
const helmet = require('helmet');
const cors = require('./middleware/cors');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { testConnection } = require('./config/database');
const routes = require('./routes');
const logger = require('./utils/logger');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false
}));

// CORS middleware
app.use(cors);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl} - IP: ${req.ip}`);
  next();
});

// Static files
app.use(express.static('public'));

// Health check endpoint (before API routes)
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: '1.0.0'
  });
});

// API routes
app.use('/api', routes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Campus Event Management API',
    version: '1.0.0',
    description: 'Event management system for colleges with student registration, attendance tracking, and comprehensive reporting',
    tech_stack: {
      backend: 'Node.js + Express.js',
      database: 'MySQL',
      features: ['Event Management', 'Student Registration', 'Attendance Tracking', 'Feedback Collection', 'Comprehensive Reporting']
    },
    bonus_features: [
      'Top 3 Most Active Students',
      'Flexible Event Filtering (by type, college, participation)',
      'CSV Report Export',
      'Advanced Analytics Dashboard',
      'Bulk Attendance Operations'
    ],
    endpoints: {
      api_root: '/api',
      health_check: '/health',
      events: '/api/events',
      students: '/api/students',
      attendance: '/api/attendance',
      feedback: '/api/feedback',
      reports: '/api/reports'
    },
    documentation: 'See README.md for setup and usage instructions',
    author: 'Webknot Technologies Campus Drive Assignment'
  });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Start server
const startServer = async () => {
  try {
    // Test database connection
    const dbConnected = await testConnection();
    if (!dbConnected) {
      logger.error('Failed to connect to database, exiting...');
      process.exit(1);
    }

    // Start listening
    const server = app.listen(PORT, () => {
      logger.info(`🚀 Campus Event Management Server running on port ${PORT}`);
      logger.info(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`🗄️  Database: MySQL`);
      logger.info(`🌐 API Documentation: http://localhost:${PORT}/api`);
      logger.info(`❤️  Health Check: http://localhost:${PORT}/health`);
      logger.info('✅ All systems operational!');

      // Log all available routes
      logger.info('📋 Available API Endpoints:');
      logger.info('   GET  /api - API overview');
      logger.info('   GET  /api/events - List events (supports filtering)');
      logger.info('   POST /api/events/:id/register - Register for event');
      logger.info('   GET  /api/students/most-active - Top active students (BONUS)');
      logger.info('   POST /api/attendance/mark - Mark attendance');
      logger.info('   POST /api/feedback - Submit feedback');
      logger.info('   GET  /api/reports/events/flexible - Flexible reporting (BONUS)');
    });

    // Handle server errors
    server.on('error', (error) => {
      if (error.syscall !== 'listen') {
        throw error;
      }

      switch (error.code) {
        case 'EACCES':
          logger.error(`Port ${PORT} requires elevated privileges`);
          process.exit(1);
          break;
        case 'EADDRINUSE':
          logger.error(`Port ${PORT} is already in use`);
          process.exit(1);
          break;
        default:
          throw error;
      }
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Initialize server
startServer();

module.exports = app;
