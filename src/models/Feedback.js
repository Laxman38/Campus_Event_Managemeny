const BaseModel = require('./BaseModel');
const { executeQuery } = require('../config/database');

class Feedback extends BaseModel {
  constructor() {
    super('feedback');
  }

  // Submit feedback for an event
  async submitFeedback(registrationId, rating, comments = '', categories = null) {
    // Validate rating
    if (rating < 1 || rating > 5) {
      return { success: false, error: 'Rating must be between 1 and 5' };
    }

    // Check if feedback already exists
    const existingQuery = 'SELECT * FROM feedback WHERE registration_id = ?';
    const existing = await executeQuery(existingQuery, [registrationId]);

    const feedbackData = {
      registration_id: registrationId,
      rating: rating,
      comments: comments || null,
      feedback_categories: categories ? JSON.stringify(categories) : null
    };

    if (existing.data && existing.data.length > 0) {
      // Update existing feedback
      delete feedbackData.registration_id; // Don't update registration_id
      return await this.update(existing.data[0].feedback_id, feedbackData);
    } else {
      // Create new feedback
      return await this.create(feedbackData);
    }
  }

  // Get feedback report for an event
  async getEventFeedbackReport(eventId) {
    const query = `
      SELECT 
        e.event_name,
        e.event_type,
        c.college_name,
        COUNT(f.feedback_id) as total_feedback,
        ROUND(AVG(f.rating), 2) as average_rating,
        COUNT(CASE WHEN f.rating = 5 THEN 1 END) as five_star,
        COUNT(CASE WHEN f.rating = 4 THEN 1 END) as four_star,
        COUNT(CASE WHEN f.rating = 3 THEN 1 END) as three_star,
        COUNT(CASE WHEN f.rating = 2 THEN 1 END) as two_star,
        COUNT(CASE WHEN f.rating = 1 THEN 1 END) as one_star,
        GROUP_CONCAT(
          CASE WHEN f.comments IS NOT NULL AND f.comments != '' 
          THEN f.comments 
          END SEPARATOR ' | '
        ) as sample_comments
      FROM events e
      LEFT JOIN colleges c ON e.college_id = c.college_id
      LEFT JOIN registrations r ON e.event_id = r.event_id
      LEFT JOIN feedback f ON r.registration_id = f.registration_id
      WHERE e.event_id = ?
      GROUP BY e.event_id
    `;
    return await executeQuery(query, [eventId]);
  }

  // Get overall feedback statistics
  async getFeedbackStats(collegeId = null) {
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
        COUNT(f.feedback_id) as feedback_count,
        ROUND(AVG(f.rating), 2) as average_rating,
        MIN(f.rating) as min_rating,
        MAX(f.rating) as max_rating
      FROM events e
      LEFT JOIN colleges c ON e.college_id = c.college_id
      LEFT JOIN registrations r ON e.event_id = r.event_id
      LEFT JOIN feedback f ON r.registration_id = f.registration_id
      ${whereClause}
      GROUP BY e.event_id
      HAVING feedback_count > 0
      ORDER BY average_rating DESC, feedback_count DESC
    `;
    return await executeQuery(query, params);
  }
}

module.exports = new Feedback();
