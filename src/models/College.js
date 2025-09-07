const BaseModel = require('./BaseModel');
const { executeQuery } = require('../config/database');

class College extends BaseModel {
  constructor() {
    super('colleges');
  }

  // Find college with student and event counts
  async findWithStats(collegeId) {
    const query = `
      SELECT 
        c.*,
        COUNT(DISTINCT s.student_id) as total_students,
        COUNT(DISTINCT e.event_id) as total_events
      FROM colleges c
      LEFT JOIN students s ON c.college_id = s.college_id
      LEFT JOIN events e ON c.college_id = e.college_id
      WHERE c.college_id = ?
      GROUP BY c.college_id
    `;
    return await executeQuery(query, [collegeId]);
  }

  // Get all colleges with basic stats
  async getAllWithStats() {
    const query = `
      SELECT 
        c.*,
        COUNT(DISTINCT s.student_id) as total_students,
        COUNT(DISTINCT e.event_id) as total_events,
        COUNT(DISTINCT r.registration_id) as total_registrations
      FROM colleges c
      LEFT JOIN students s ON c.college_id = s.college_id
      LEFT JOIN events e ON c.college_id = e.college_id
      LEFT JOIN registrations r ON e.event_id = r.event_id
      GROUP BY c.college_id
      ORDER BY c.college_name
    `;
    return await executeQuery(query);
  }
}

module.exports = new College();
