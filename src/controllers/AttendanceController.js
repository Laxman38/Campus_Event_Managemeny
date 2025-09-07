const { validationResult } = require('express-validator');
const BaseController = require('./BaseController');
const Attendance = require('../models/Attendance');

class AttendanceController extends BaseController {
  // Mark attendance for a student
  markAttendance = async (req, res) => {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation errors',
          errors: errors.array()
        });
      }

      const { registration_id, method = 'Manual' } = req.body;

      const result = await Attendance.markAttendance(registration_id, method);

      if (result.success) {
        return this.sendSuccess(res, result.data, 'Attendance marked successfully');
      } else {
        return this.sendError(res, result.error || 'Failed to mark attendance', 500);
      }
    } catch (error) {
      console.error('Mark attendance error:', error);
      return this.sendError(res, 'Failed to mark attendance', 500, error.message);
    }
  };

  // Get attendance for a specific event
  getEventAttendance = async (req, res) => {
    try {
      const { event_id } = req.params;
      const result = await Attendance.getEventAttendanceReport(event_id);
      return this.handleDatabaseResult(res, result, 'Event attendance report retrieved successfully');
    } catch (error) {
      console.error('Get event attendance error:', error);
      return this.sendError(res, 'Failed to retrieve event attendance', 500, error.message);
    }
  };

  // Get overall attendance statistics
  getAttendanceStats = async (req, res) => {
    try {
      const { college_id } = req.query;
      const result = await Attendance.getAttendanceStats(college_id);
      return this.handleDatabaseResult(res, result, 'Attendance statistics retrieved successfully');
    } catch (error) {
      console.error('Get attendance stats error:', error);
      return this.sendError(res, 'Failed to retrieve attendance statistics', 500, error.message);
    }
  };

  // Bulk mark attendance (for QR code scanning etc.)
  bulkMarkAttendance = async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation errors',
          errors: errors.array()
        });
      }

      const { registrations, method = 'Manual' } = req.body;
      const results = [];

      for (const registration_id of registrations) {
        const result = await Attendance.markAttendance(registration_id, method);
        results.push({
          registration_id,
          success: result.success,
          error: result.error || null
        });
      }

      const successful = results.filter(r => r.success).length;
      const total = results.length;

      return this.sendSuccess(res, results, `Bulk attendance completed: ${successful}/${total} successful`);
    } catch (error) {
      console.error('Bulk mark attendance error:', error);
      return this.sendError(res, 'Failed to mark bulk attendance', 500, error.message);
    }
  };
}

module.exports = new AttendanceController();
