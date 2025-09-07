const BaseModel = require('./BaseModel');
const { executeQuery } = require('../config/database');

class Registration extends BaseModel {
  constructor() {
    super('registrations');
  }

  // Register student for event
  async registerStudent(eventId, studentId) {
    // First check if already registered
    const existingQuery = `
      SELECT * FROM registrations 
      WHERE event_id = ? AND student_id = ?
    `;
    const existing = await executeQuery(existingQuery, [eventId, studentId]);

    if (existing.data && existing.data.length > 0) {
      return { success: false, error: 'Student already registered for this event' };
    }

    // Check event capacity
    const capacityQuery = `
      SELECT 
        e.max_capacity,
        COUNT(r.registration_id) as current_registrations
      FROM events e
      LEFT JOIN registrations r ON e.event_id = r.event_id AND r.status = 'Registered'
      WHERE e.event_id = ?
      GROUP BY e.event_id
    `;
    const capacityResult = await executeQuery(capacityQuery, [eventId]);

    if (!capacityResult.success || capacityResult.data.length === 0) {
      return { success: false, error: 'Event not found' };
    }

    const { max_capacity, current_registrations } = capacityResult.data[0];
    const status = current_registrations < max_capacity ? 'Registered' : 'Waitlisted';

    // Create registration
    const result = await this.create({
      event_id: eventId,
      student_id: studentId,
      status: status,
      registration_source: 'API'
    });

    return {
      success: result.success,
      data: result.data,
      status: status,
      message: `Successfully ${status.toLowerCase()}`
    };
  }

  // Get registrations for an event
  async getEventRegistrations(eventId) {
    const query = `
      SELECT 
        r.*,
        s.student_name,
        s.email,
        s.roll_number,
        s.department,
        a.attended,
        a.check_in_time,
        f.rating as feedback_rating
      FROM registrations r
      JOIN students s ON r.student_id = s.student_id
      LEFT JOIN attendance a ON r.registration_id = a.registration_id
      LEFT JOIN feedback f ON r.registration_id = f.registration_id
      WHERE r.event_id = ?
      ORDER BY r.registration_date
    `;
    return await executeQuery(query, [eventId]);
  }

  // Get student's registrations
  async getStudentRegistrations(studentId) {
    const query = `
      SELECT 
        r.*,
        e.event_name,
        e.event_type,
        e.start_date,
        e.venue,
        c.college_name,
        a.attended,
        f.rating as feedback_rating
      FROM registrations r
      JOIN events e ON r.event_id = e.event_id
      JOIN colleges c ON e.college_id = c.college_id
      LEFT JOIN attendance a ON r.registration_id = a.registration_id
      LEFT JOIN feedback f ON r.registration_id = f.registration_id
      WHERE r.student_id = ?
      ORDER BY r.registration_date DESC
    `;
    return await executeQuery(query, [studentId]);
  }
}

module.exports = new Registration();
