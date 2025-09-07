const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const AttendanceController = require('../controllers/AttendanceController');
const { rateLimiter } = require('../middleware/rateLimiter');

// Validation rules
const attendanceValidation = [
  body('registration_id').isInt({ min: 1 }).withMessage('Valid registration ID required'),
  body('method').optional().isIn(['Manual', 'QR Code', 'NFC']).withMessage('Valid attendance method required')
];

const bulkAttendanceValidation = [
  body('registrations').isArray({ min: 1 }).withMessage('Registrations array required'),
  body('registrations.*').isInt({ min: 1 }).withMessage('All registration IDs must be valid integers'),
  body('method').optional().isIn(['Manual', 'QR Code', 'NFC']).withMessage('Valid attendance method required')
];

// Routes

/**
 * @route   POST /api/attendance/mark
 * @desc    Mark attendance for a student
 * @access  Public
 */
router.post('/mark', [
  rateLimiter,
  ...attendanceValidation
], AttendanceController.markAttendance);

/**
 * @route   POST /api/attendance/bulk-mark
 * @desc    Mark attendance for multiple students (bulk operation)
 * @access  Public
 */
router.post('/bulk-mark', [
  rateLimiter,
  ...bulkAttendanceValidation
], AttendanceController.bulkMarkAttendance);

/**
 * @route   GET /api/attendance/event/:event_id
 * @desc    Get attendance report for an event
 * @access  Public
 */
router.get('/event/:event_id', [
  param('event_id').isInt({ min: 1 }).withMessage('Valid event ID required')
], AttendanceController.getEventAttendance);

/**
 * @route   GET /api/attendance/stats
 * @desc    Get overall attendance statistics
 * @access  Public
 * @query   college_id - Filter by college (optional)
 */
router.get('/stats', AttendanceController.getAttendanceStats);

module.exports = router;
