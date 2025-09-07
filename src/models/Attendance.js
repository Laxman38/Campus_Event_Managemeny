const BaseModel = require('./BaseModel');
const { executeQuery } = require('../config/database');

class Attendance extends BaseModel {
  constructor() {
    super('attendance');
  }

  /**
   * Mark attendance for a registration
   * Returns a consistent object: { success, data, error }
   */
  async markAttendance(registrationId, method = 'Manual') {
    if (!registrationId) {
      return { success: false, error: 'Invalid registration ID' };
    }

    try {
      // Check if attendance already exists
      const existingQuery = 'SELECT * FROM attendance WHERE registration_id = ?';
      const existing = await executeQuery(existingQuery, [registrationId]);

      const attendanceData = {
        registration_id: registrationId,
        check_in_time: new Date(),
        attended: true,
        attendance_method: method
      };

      if (existing.length > 0) {
        // Update existing attendance
        const updateQuery = `
          UPDATE attendance 
          SET check_in_time = ?, attended = ?, attendance_method = ?, updated_at = CURRENT_TIMESTAMP
          WHERE registration_id = ?
        `;
        await executeQuery(updateQuery, [
          attendanceData.check_in_time,
          attendanceData.attended,
          attendanceData.attendance_method,
          registrationId
        ]);

        return { success: true, data: attendanceData };
      } else {
        // Create new attendance record
        const created = await this.create(attendanceData);
        return { success: true, data: created };
      }
    } catch (error) {
      console.error('Attendance mark error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get attendance report for a specific event
   */
  async getEventAttendanceReport(eventId) {
    if (!eventId) throw new Error('Invalid event ID');

    const query = `
      SELECT 
        e.event_name,
        e.event_type,
        e.start_date,
        COUNT(r.registration_id) as total_registered,
        COUNT(CASE WHEN a.attended = TRUE THEN 1 END) as total_attended,
        ROUND(
          COUNT(CASE WHEN a.attended = TRUE THEN 1 END) * 100.0 / NULLIF(COUNT(r.registration_id), 0), 2
        ) as attendance_percentage,
        GROUP_CONCAT(
          CASE WHEN a.attended = TRUE 
          THEN CONCAT(s.student_name, ' (', s.roll_number, ')') 
          END SEPARATOR ', '
        ) as attended_students
      FROM events e
      LEFT JOIN registrations r ON e.event_id = r.event_id AND r.status = 'Registered'
      LEFT JOIN students s ON r.student_id = s.student_id
      LEFT JOIN attendance a ON r.registration_id = a.registration_id
      WHERE e.event_id = ?
      GROUP BY e.event_id
    `;
    return await executeQuery(query, [eventId]);
  }

  /**
   * Get overall attendance statistics, optionally filtered by college
   */
  async getAttendanceStats(collegeId = null) {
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
        COUNT(r.registration_id) as total_registered,
        COUNT(CASE WHEN a.attended = TRUE THEN 1 END) as total_attended,
        ROUND(
          COUNT(CASE WHEN a.attended = TRUE THEN 1 END) * 100.0 / NULLIF(COUNT(r.registration_id), 0), 2
        ) as attendance_percentage
      FROM events e
      LEFT JOIN colleges c ON e.college_id = c.college_id
      LEFT JOIN registrations r ON e.event_id = r.event_id AND r.status = 'Registered'
      LEFT JOIN attendance a ON r.registration_id = a.registration_id
      ${whereClause}
      GROUP BY e.event_id
      HAVING total_registered > 0
      ORDER BY attendance_percentage DESC
    `;

    return await executeQuery(query, params);
  }
}

module.exports = new Attendance();
