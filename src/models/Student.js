const BaseModel = require('./BaseModel');
const { executeQuery } = require('../config/database');

class Student extends BaseModel {
  constructor() {
    super('students');
  }

  // Find student by email
  async findByEmail(email) {
    const query = 'SELECT * FROM students WHERE email = ?';
    return await executeQuery(query, [email]);
  }

  // Find student by roll number and college
  async findByRollNumber(rollNumber, collegeId) {
    const query = 'SELECT * FROM students WHERE roll_number = ? AND college_id = ?';
    return await executeQuery(query, [rollNumber, collegeId]);
  }

  // Get student participation stats
  async getParticipationStats(studentId) {
    const query = `
      SELECT 
        s.*,
        c.college_name,
        COUNT(r.registration_id) as events_registered,
        COUNT(CASE WHEN a.attended = TRUE THEN 1 END) as events_attended,
        COUNT(f.feedback_id) as feedback_given,
        ROUND(AVG(f.rating), 2) as avg_rating_given
      FROM students s
      LEFT JOIN colleges c ON s.college_id = c.college_id
      LEFT JOIN registrations r ON s.student_id = r.student_id AND r.status = 'Registered'
      LEFT JOIN attendance a ON r.registration_id = a.registration_id
      LEFT JOIN feedback f ON r.registration_id = f.registration_id
      WHERE s.student_id = ?
      GROUP BY s.student_id
    `;
    return await executeQuery(query, [studentId]);
  }

  // Get most active students (BONUS FEATURE)
async getMostActive(limit = 3, collegeId = null) {
  let whereClause = '';
  let params = [];

  if (collegeId) {
    whereClause = 'WHERE s.college_id = ?';
    params.push(collegeId);
  }

  // Inline the limit directly instead of using placeholder
  const query = `
    SELECT 
      s.*,
      c.college_name,
      COUNT(CASE WHEN a.attended = TRUE THEN 1 END) as events_attended,
      COUNT(r.registration_id) as events_registered,
      ROUND(COUNT(CASE WHEN a.attended = TRUE THEN 1 END) * 100.0 / COUNT(r.registration_id), 2) as attendance_rate,
      COUNT(f.feedback_id) as feedback_given
    FROM students s
    LEFT JOIN colleges c ON s.college_id = c.college_id
    LEFT JOIN registrations r ON s.student_id = r.student_id AND r.status = 'Registered'
    LEFT JOIN attendance a ON r.registration_id = a.registration_id
    LEFT JOIN feedback f ON r.registration_id = f.registration_id
    ${whereClause}
    GROUP BY s.student_id
    HAVING events_attended > 0
    ORDER BY events_attended DESC, attendance_rate DESC, events_registered DESC
    LIMIT ${Number(limit)}
  `;

  return await executeQuery(query, params);
}
}

module.exports = new Student();
