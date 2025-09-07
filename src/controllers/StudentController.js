const Student = require('../models/Student');
const Registration = require('../models/Registration');

const StudentController = {
  // Helper functions
  sendSuccess: (res, data, message = 'Success', status = 200) => {
    return res.status(status).json({ success: true, message, data });
  },

  sendError: (res, message = 'Error', status = 500, error = null) => {
    return res.status(status).json({ success: false, message, error });
  },

  handleDatabaseResult: (res, result, successMessage = 'Success', notFoundMessage = 'Not found') => {
    if (!result || (Array.isArray(result.data) && result.data.length === 0)) {
      return StudentController.sendError(res, notFoundMessage, 404);
    }
    return StudentController.sendSuccess(res, result.data, successMessage);
  },

  handleValidationErrors: (req, res) => {
    const { validationResult } = require('express-validator');
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return StudentController.sendError(res, 'Validation failed', 400, errors.array());
    }
    return null;
  },

  // Get all students
  async getAllStudents(req, res) {
    try {
      const { college_id, department } = req.query;
      let conditions = '';
      let params = [];

      if (college_id) {
        conditions += 'WHERE college_id = ?';
        params.push(college_id);
      }

      if (department) {
        conditions += conditions ? ' AND department = ?' : 'WHERE department = ?';
        params.push(department);
      }

      conditions += ' ORDER BY student_name';

      const result = await Student.findAll(conditions, params);
      return StudentController.handleDatabaseResult(res, result, 'Students retrieved successfully');
    } catch (error) {
      console.error('Get students error:', error);
      return StudentController.sendError(res, 'Failed to retrieve students', 500, error.message);
    }
  },

  // Get single student with participation stats
  async getStudent(req, res) {
    try {
      const { id } = req.params;
      const result = await Student.getParticipationStats(id);
      return StudentController.handleDatabaseResult(res, result, 'Student retrieved successfully', 'Student not found');
    } catch (error) {
      console.error('Get student error:', error);
      return StudentController.sendError(res, 'Failed to retrieve student', 500, error.message);
    }
  },

  // Create new student
  async createStudent(req, res) {
    try {
      const validationError = StudentController.handleValidationErrors(req, res);
      if (validationError) return validationError;

      const studentData = {
        college_id: req.body.college_id,
        student_name: req.body.student_name,
        email: req.body.email,
        roll_number: req.body.roll_number,
        department: req.body.department,
        year: req.body.year,
        phone: req.body.phone
      };

      const result = await Student.create(studentData);

      if (result.success) {
        return StudentController.sendSuccess(res, { student_id: result.data.insertId }, 'Student created successfully', 201);
      } else {
        const statusCode = result.error.includes('Duplicate') ? 409 : 500;
        return StudentController.sendError(res, result.error, statusCode);
      }
    } catch (error) {
      console.error('Create student error:', error);
      return StudentController.sendError(res, 'Failed to create student', 500, error.message);
    }
  },

  // Get student's registrations
  async getStudentRegistrations(req, res) {
    try {
      const { id } = req.params;
      const result = await Registration.getStudentRegistrations(id);
      return StudentController.handleDatabaseResult(res, result, 'Student registrations retrieved successfully');
    } catch (error) {
      console.error('Get student registrations error:', error);
      return StudentController.sendError(res, 'Failed to retrieve student registrations', 500, error.message);
    }
  },

  // Get most active students
  async getMostActiveStudents(req, res) {
    try {
      const { limit = 3, college_id } = req.query;
      const result = await Student.getMostActive(parseInt(limit), college_id);
      return StudentController.handleDatabaseResult(res, result, `Top ${limit} most active students retrieved successfully`);
    } catch (error) {
      console.error('Get most active students error:', error);
      return StudentController.sendError(res, 'Failed to retrieve most active students', 500, error.message);
    }
  },

  // Get student participation report
  async getParticipationReport(req, res) {
    try {
      const { college_id } = req.query;
      let conditions = 'ORDER BY events_attended DESC, events_registered DESC';
      let params = [];

      if (college_id) {
        conditions = 'WHERE s.college_id = ? ' + conditions;
        params.push(college_id);
      }

      const { executeQuery } = require('../config/database');
      const result = await executeQuery(`SELECT * FROM student_participation ${conditions}`, params);

      return StudentController.handleDatabaseResult(res, result, 'Student participation report generated successfully');
    } catch (error) {
      console.error('Participation report error:', error);
      return StudentController.sendError(res, 'Failed to generate participation report', 500, error.message);
    }
  }
};

module.exports = StudentController;
