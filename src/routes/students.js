const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const StudentController = require('../controllers/StudentController');
const { rateLimiter } = require('../middleware/rateLimiter');

// Validation rules
const studentValidation = [
  body('college_id').isInt({ min: 1 }).withMessage('Valid college ID required'),
  body('student_name').trim().isLength({ min: 2, max: 255 }).withMessage('Student name must be 2-255 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('roll_number').trim().isLength({ min: 1, max: 50 }).withMessage('Roll number is required'),
  body('department').trim().isLength({ min: 1, max: 100 }).withMessage('Department is required'),
  body('year').isInt({ min: 1, max: 4 }).withMessage('Year must be 1-4'),
  body('phone').optional().isMobilePhone().withMessage('Valid phone number required')
];

// Routes

/**
 * @route   GET /api/students
 * @desc    Get all students with optional filtering
 * @access  Public
 * @query   college_id - Filter by college
 * @query   department - Filter by department
 */
router.get('/', StudentController.getAllStudents);

/**
 * @route   GET /api/students/most-active
 * @desc    Get most active students (BONUS FEATURE)
 * @access  Public
 * @query   limit - Number of students to return (default: 3)
 * @query   college_id - Filter by college (optional)
 */
router.get('/most-active', StudentController.getMostActiveStudents);

/**
 * @route   GET /api/students/participation-report
 * @desc    Get student participation report
 * @access  Public
 * @query   college_id - Filter by college (optional)
 */
router.get('/participation-report', StudentController.getParticipationReport);

/**
 * @route   GET /api/students/:id
 * @desc    Get single student with participation statistics
 * @access  Public
 */
router.get('/:id', [
  param('id').isInt({ min: 1 }).withMessage('Valid student ID required')
], StudentController.getStudent);

/**
 * @route   POST /api/students
 * @desc    Create new student
 * @access  Public
 */
router.post('/', [
  rateLimiter,
  ...studentValidation
], StudentController.createStudent);

/**
 * @route   GET /api/students/:id/registrations
 * @desc    Get student's event registrations
 * @access  Public
 */
router.get('/:id/registrations', [
  param('id').isInt({ min: 1 }).withMessage('Valid student ID required')
], StudentController.getStudentRegistrations);

module.exports = router;
