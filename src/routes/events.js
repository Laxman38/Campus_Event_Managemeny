const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const EventController = require('../controllers/EventController');
const { rateLimiter } = require('../middleware/rateLimiter');

// Validation rules
const eventValidation = [
  body('college_id').isInt({ min: 1 }).withMessage('Valid college ID required'),
  body('event_name').trim().isLength({ min: 3, max: 255 }).withMessage('Event name must be 3-255 characters'),
  body('event_type').isIn(['Workshop', 'Hackathon', 'Fest', 'Seminar', 'Tech Talk']).withMessage('Valid event type required'),
  body('description').optional().trim().isLength({ max: 1000 }),
  body('start_date').isDate().withMessage('Valid start date required'),
  body('end_date').isDate().withMessage('Valid end date required'),
  body('max_capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
  body('venue').trim().isLength({ min: 1, max: 255 }).withMessage('Venue is required')
];

const registrationValidation = [
  body('student_id').isInt({ min: 1 }).withMessage('Valid student ID required')
];

// Routes

/**
 * @route   GET /api/events
 * @desc    Get all events with optional filtering (BONUS: Flexible filtering)
 * @access  Public
 * @query   type - Filter by event type
 * @query   college_id - Filter by college
 */
router.get('/', EventController.getAllEvents);

/**
 * @route   GET /api/events/popularity
 * @desc    Get event popularity report
 * @access  Public
 * @query   college_id - Filter by college (optional)
 */
router.get('/popularity', EventController.getPopularityReport);

/**
 * @route   GET /api/events/:id
 * @desc    Get single event with statistics
 * @access  Public
 */
router.get('/:id', [
  param('id').isInt({ min: 1 }).withMessage('Valid event ID required')
], EventController.getEvent);

/**
 * @route   POST /api/events
 * @desc    Create new event
 * @access  Public (In production, this would be admin only)
 */
router.post('/', [
  rateLimiter,
  ...eventValidation
], EventController.createEvent);

/**
 * @route   PUT /api/events/:id
 * @desc    Update event
 * @access  Public (In production, this would be admin only)
 */
router.put('/:id', [
  param('id').isInt({ min: 1 }).withMessage('Valid event ID required'),
  ...eventValidation
], EventController.updateEvent);

/**
 * @route   DELETE /api/events/:id
 * @desc    Delete event
 * @access  Public (In production, this would be admin only)
 */
router.delete('/:id', [
  param('id').isInt({ min: 1 }).withMessage('Valid event ID required')
], EventController.deleteEvent);

/**
 * @route   POST /api/events/:id/register
 * @desc    Register student for event
 * @access  Public
 */
router.post('/:id/register', [
  param('id').isInt({ min: 1 }).withMessage('Valid event ID required'),
  ...registrationValidation
], EventController.registerStudent);

/**
 * @route   GET /api/events/:id/registrations
 * @desc    Get all registrations for an event
 * @access  Public
 */
router.get('/:id/registrations', [
  param('id').isInt({ min: 1 }).withMessage('Valid event ID required')
], EventController.getEventRegistrations);

module.exports = router;
