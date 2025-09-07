const BaseController = require('./BaseController');
const Event = require('../models/Event');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Feedback = require('../models/Feedback');
const { executeQuery } = require('../config/database');

class ReportsController extends BaseController {
  // Generate comprehensive dashboard report
  getDashboardStats = async (req, res) => {
    try {
      const { college_id } = req.query;
      let whereClause = '';
      let params = [];

      if (college_id) {
        whereClause = 'WHERE e.college_id = ?';
        params = [college_id];
      }

      const statsQuery = `
        SELECT 
          COUNT(DISTINCT c.college_id) as total_colleges,
          COUNT(DISTINCT s.student_id) as total_students,
          COUNT(DISTINCT e.event_id) as total_events,
          COUNT(r.registration_id) as total_registrations,
          COUNT(CASE WHEN a.attended = TRUE THEN 1 END) as total_attendance,
          COUNT(f.feedback_id) as total_feedback,
          ROUND(AVG(f.rating), 2) as average_rating
        FROM colleges c
        LEFT JOIN students s ON c.college_id = s.college_id
        LEFT JOIN events e ON c.college_id = e.college_id
        LEFT JOIN registrations r ON e.event_id = r.event_id AND r.status = 'Registered'
        LEFT JOIN attendance a ON r.registration_id = a.registration_id
        LEFT JOIN feedback f ON r.registration_id = f.registration_id
        ${whereClause}
      `;

      const statsResult = await executeQuery(statsQuery, params);
      const stats = statsResult[0] || {};

      const eventTypeQuery = `
        SELECT 
          event_type,
          COUNT(*) as count,
          ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM events ${whereClause}), 2) as percentage
        FROM events e
        ${whereClause}
        GROUP BY event_type
        ORDER BY count DESC
      `;

      const eventTypeResult = await executeQuery(eventTypeQuery, params);

      return this.sendSuccess(res, {
        overview: stats,
        event_type_distribution: eventTypeResult || []
      }, 'Dashboard statistics retrieved successfully');

    } catch (error) {
      console.error('Dashboard stats error:', error);
      return this.sendError(res, 'Failed to retrieve dashboard statistics', 500, error.message);
    }
  };

  // Flexible event report with multiple filtering options
  getFlexibleEventReport = async (req, res) => {
    try {
      const { 
        event_type, college_id, min_registrations = 0, start_date, end_date,
        sort_by = 'total_registrations', order = 'DESC', limit = 100
      } = req.query;

      const whereConditions = [];
      const params = [];

      if (event_type) { whereConditions.push('e.event_type = ?'); params.push(event_type); }
      if (college_id) { whereConditions.push('e.college_id = ?'); params.push(college_id); }
      if (start_date) { whereConditions.push('e.start_date >= ?'); params.push(start_date); }
      if (end_date) { whereConditions.push('e.start_date <= ?'); params.push(end_date); }

      const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';
      const havingClause = min_registrations > 0 ? `HAVING total_registrations >= ${min_registrations}` : '';

      const query = `
        SELECT 
          e.event_id,
          e.event_name,
          e.event_type,
          c.college_name,
          e.start_date,
          e.venue,
          e.max_capacity,
          COUNT(r.registration_id) as total_registrations,
          COUNT(CASE WHEN a.attended = TRUE THEN 1 END) as total_attendance,
          ROUND(COUNT(CASE WHEN a.attended = TRUE THEN 1 END) * 100.0 / NULLIF(COUNT(r.registration_id), 0), 2) as attendance_percentage,
          ROUND(AVG(f.rating), 2) as average_rating,
          COUNT(f.feedback_id) as feedback_count,
          ROUND(COUNT(r.registration_id) * 100.0 / e.max_capacity, 2) as capacity_utilization
        FROM events e
        LEFT JOIN colleges c ON e.college_id = c.college_id
        LEFT JOIN registrations r ON e.event_id = r.event_id AND r.status = 'Registered'
        LEFT JOIN attendance a ON r.registration_id = a.registration_id
        LEFT JOIN feedback f ON r.registration_id = f.registration_id
        ${whereClause}
        GROUP BY e.event_id
        ${havingClause}
        ORDER BY ${sort_by} ${order}
        LIMIT ${limit}
      `;

      const result = await executeQuery(query, params);
      return this.handleDatabaseResult(res, result, 'Flexible event report generated successfully');

    } catch (error) {
      console.error('Flexible event report error:', error);
      return this.sendError(res, 'Failed to generate flexible event report', 500, error.message);
    }
  };

  // Event summary report
  getEventSummaryReport = async (req, res) => {
    try {
      const query = 'SELECT * FROM event_summary ORDER BY total_registrations DESC';
      const result = await executeQuery(query);
      return this.handleDatabaseResult(res, result, 'Event summary report generated successfully');
    } catch (error) {
      console.error('Event summary report error:', error);
      return this.sendError(res, 'Failed to generate event summary report', 500, error.message);
    }
  };

  // Student participation report
  getStudentParticipationReport = async (req, res) => {
    try {
      const { college_id, min_events = 0 } = req.query;
      const whereClause = college_id ? `WHERE college_id = ${college_id}` : '';
      const havingClause = min_events > 0 ? `HAVING events_attended >= ${min_events}` : '';
      const query = `
        SELECT * FROM student_participation
        ${whereClause}
        ${havingClause}
        ORDER BY events_attended DESC, attendance_rate DESC
      `;
      const result = await executeQuery(query);
      return this.handleDatabaseResult(res, result, 'Student participation report generated successfully');
    } catch (error) {
      console.error('Student participation report error:', error);
      return this.sendError(res, 'Failed to generate student participation report', 500, error.message);
    }
  };

  // Export report data as CSV
  exportReport = async (req, res) => {
    try {
      const { report_type, format = 'json' } = req.query;
      let data = [];
      let filename = 'report';

      switch (report_type) {
        case 'events':
          data = (await Event.getPopularityReport()).data || [];
          filename = 'event_popularity_report';
          break;
        case 'attendance':
          data = (await Attendance.getAttendanceStats()).data || [];
          filename = 'attendance_report';
          break;
        case 'feedback':
          data = (await Feedback.getFeedbackStats()).data || [];
          filename = 'feedback_report';
          break;
        case 'students':
          data = (await Student.getMostActive(50)).data || [];
          filename = 'student_participation_report';
          break;
        default:
          return this.sendError(res, 'Invalid report type', 400);
      }

      if (format === 'csv' && data.length > 0) {
        const csv = this.convertToCSV(data);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=${filename}.csv`);
        return res.send(csv);
      }

      return this.sendSuccess(res, data, 'Report data exported successfully');
    } catch (error) {
      console.error('Export report error:', error);
      return this.sendError(res, 'Failed to export report', 500, error.message);
    }
  };

  // Helper to convert JSON to CSV
  convertToCSV = (data) => {
    if (!data || data.length === 0) return '';
    const headers = Object.keys(data[0]);
    return [
      headers.join(','),
      ...data.map(row => headers.map(header => JSON.stringify(row[header] || '')).join(','))
    ].join('\n');
  };
}

module.exports = new ReportsController();
