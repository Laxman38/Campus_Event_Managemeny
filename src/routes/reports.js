const express = require('express');
const router = express.Router();
const { query } = require('express-validator');
const ReportsController = require('../controllers/ReportsController');

// Routes

/**
 * @route   GET /api/reports/dashboard
 * @desc    Get dashboard statistics and overview
 * @access  Public
 * @query   college_id - Filter by college (optional)
 */
router.get('/dashboard', ReportsController.getDashboardStats);

/**
 * @route   GET /api/reports/events/flexible
 * @desc    Get flexible event report with multiple filtering options (BONUS FEATURE)
 * @access  Public
 * @query   event_type - Filter by event type
 * @query   college_id - Filter by college
 * @query   min_registrations - Minimum registrations filter
 * @query   start_date - Start date filter
 * @query   end_date - End date filter
 * @query   sort_by - Sort field
 * @query   order - Sort order (ASC/DESC)
 * @query   limit - Result limit
 */
router.get('/events/flexible', [
  query('event_type').optional().isIn(['Workshop', 'Hackathon', 'Fest', 'Seminar', 'Tech Talk']),
  query('college_id').optional().isInt({ min: 1 }),
  query('min_registrations').optional().isInt({ min: 0 }),
  query('start_date').optional().isDate(),
  query('end_date').optional().isDate(),
  query('sort_by').optional().isIn(['total_registrations', 'total_attendance', 'attendance_percentage', 'average_rating', 'capacity_utilization']),
  query('order').optional().isIn(['ASC', 'DESC']),
  query('limit').optional().isInt({ min: 1, max: 1000 })
], ReportsController.getFlexibleEventReport);

/**
 * @route   GET /api/reports/events/summary
 * @desc    Get comprehensive event summary report
 * @access  Public
 */
router.get('/events/summary', ReportsController.getEventSummaryReport);

/**
 * @route   GET /api/reports/students/participation
 * @desc    Get student participation summary report
 * @access  Public
 * @query   college_id - Filter by college (optional)
 * @query   min_events - Minimum events attended filter
 */
router.get('/students/participation', [
  query('college_id').optional().isInt({ min: 1 }),
  query('min_events').optional().isInt({ min: 0 })
], ReportsController.getStudentParticipationReport);

/**
 * @route   GET /api/reports/export
 * @desc    Export report data in various formats (BONUS: CSV Export)
 * @access  Public
 * @query   report_type - Type of report (events, attendance, feedback, students)
 * @query   format - Export format (json, csv)
 */
router.get('/export', [
  query('report_type').isIn(['events', 'attendance', 'feedback', 'students']).withMessage('Valid report type required'),
  query('format').optional().isIn(['json', 'csv']).withMessage('Valid format required')
], ReportsController.exportReport);

module.exports = router;
