const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const FeedbackController = require('../controllers/FeedbackController');
const { rateLimiter } = require('../middleware/rateLimiter');

// Validation rules
const feedbackValidation = [
  body('registration_id').isInt({ min: 1 }).withMessage('Valid registration ID required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comments').optional().trim().isLength({ max: 1000 }).withMessage('Comments too long'),
  body('categories').optional().isObject().withMessage('Categories must be an object')
];

// Routes

/**
 * @route   POST /api/feedback
 * @desc    Submit feedback for an event
 * @access  Public
 */
router.post('/', [
  rateLimiter,
  ...feedbackValidation
], FeedbackController.submitFeedback);

/**
 * @route   GET /api/feedback/event/:event_id
 * @desc    Get feedback report for an event
 * @access  Public
 */
router.get('/event/:event_id', [
  param('event_id').isInt({ min: 1 }).withMessage('Valid event ID required')
], FeedbackController.getEventFeedback);

/**
 * @route   GET /api/feedback/stats
 * @desc    Get overall feedback statistics
 * @access  Public
 * @query   college_id - Filter by college (optional)
 */
router.get('/stats', FeedbackController.getFeedbackStats);

/**
 * @route   GET /api/feedback/by-rating
 * @desc    Get feedback filtered by rating range
 * @access  Public
 * @query   min_rating - Minimum rating (1-5)
 * @query   max_rating - Maximum rating (1-5)
 * @query   college_id - Filter by college (optional)
 */
router.get('/by-rating', [
  query('min_rating').optional().isInt({ min: 1, max: 5 }),
  query('max_rating').optional().isInt({ min: 1, max: 5 })
], FeedbackController.getFeedbackByRating);

module.exports = router;
