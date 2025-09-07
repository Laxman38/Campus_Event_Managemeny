const BaseModel = require('./BaseModel');
const { executeQuery } = require('../config/database');

class Event extends BaseModel {
  constructor() {
    super('events');
  }

  // Get event with registration and attendance stats
  async findWithStats(eventId) {
    const query = `
      SELECT 
        e.*,
        c.college_name,
        COUNT(r.registration_id) as total_registrations,
        COUNT(CASE WHEN r.status = 'Registered' THEN 1 END) as confirmed_registrations,
        COUNT(CASE WHEN a.attended = TRUE THEN 1 END) as total_attendance,
        ROUND(AVG(f.rating), 2) as average_rating,
        COUNT(f.feedback_id) as feedback_count
      FROM events e
      LEFT JOIN colleges c ON e.college_id = c.college_id
      LEFT JOIN registrations r ON e.event_id = r.event_id
      LEFT JOIN attendance a ON r.registration_id = a.registration_id
      LEFT JOIN feedback f ON r.registration_id = f.registration_id
      WHERE e.event_id = ?
      GROUP BY e.event_id
    `;
    return await executeQuery(query, [eventId]);
  }

  // Get events by type (BONUS FEATURE - Flexible Filtering)
  async findByType(eventType, collegeId = null) {
    let whereClause = 'WHERE e.event_type = ?';
    let params = [eventType];

    if (collegeId) {
      whereClause += ' AND e.college_id = ?';
      params.push(collegeId);
    }

    const query = `
      SELECT 
        e.*,
        c.college_name,
        COUNT(r.registration_id) as total_registrations,
        COUNT(CASE WHEN a.attended = TRUE THEN 1 END) as total_attendance,
        ROUND(AVG(f.rating), 2) as average_rating
      FROM events e
      LEFT JOIN colleges c ON e.college_id = c.college_id
      LEFT JOIN registrations r ON e.event_id = r.event_id AND r.status = 'Registered'
      LEFT JOIN attendance a ON r.registration_id = a.registration_id
      LEFT JOIN feedback f ON r.registration_id = f.registration_id
      ${whereClause}
      GROUP BY e.event_id
      ORDER BY total_registrations DESC
    `;
    return await executeQuery(query, params);
  }

  // Get event popularity report
  async getPopularityReport(collegeId = null) {
    let whereClause = '';
    let params = [];

    if (collegeId) {
      whereClause = 'WHERE e.college_id = ?';
      params = [collegeId];
    }

    const query = `
      SELECT 
        e.event_id,
        e.event_name,
        e.event_type,
        c.college_name,
        e.max_capacity,
        COUNT(r.registration_id) as total_registrations,
        ROUND(COUNT(r.registration_id) * 100.0 / e.max_capacity, 2) as fill_percentage,
        COUNT(CASE WHEN a.attended = TRUE THEN 1 END) as attendance_count,
        ROUND(COUNT(CASE WHEN a.attended = TRUE THEN 1 END) * 100.0 / COUNT(r.registration_id), 2) as attendance_percentage
      FROM events e
      LEFT JOIN colleges c ON e.college_id = c.college_id
      LEFT JOIN registrations r ON e.event_id = r.event_id AND r.status = 'Registered'
      LEFT JOIN attendance a ON r.registration_id = a.registration_id
      ${whereClause}
      GROUP BY e.event_id
      ORDER BY total_registrations DESC
    `;
    return await executeQuery(query, params);
  }

  // Get events by college
  async findByCollege(collegeId) {
    const query = `
      SELECT e.*, COUNT(r.registration_id) as registration_count
      FROM events e
      LEFT JOIN registrations r ON e.event_id = r.event_id AND r.status = 'Registered'
      WHERE e.college_id = ?
      GROUP BY e.event_id
      ORDER BY e.start_date DESC
    `;
    return await executeQuery(query, [collegeId]);
  }
}

module.exports = new Event();
