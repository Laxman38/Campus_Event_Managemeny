const BaseController = require('./BaseController');
const Feedback = require('../models/Feedback');
const { executeQuery } = require('../config/database');

class FeedbackController extends BaseController {
  // Submit feedback for an event
  submitFeedback = async (req, res) => {
    try {
      const validationError = this.handleValidationErrors(req, res);
      if (validationError) return validationError;

      const { registration_id, rating, comments, categories } = req.body;

      const result = await Feedback.submitFeedback(registration_id, rating, comments, categories);

      if (result.success) {
        return this.sendSuccess(res, result.data, 'Feedback submitted successfully');
      } else {
        return this.sendError(res, result.error || 'Failed to submit feedback', 400);
      }
    } catch (error) {
      console.error('Submit feedback error:', error);
      return this.sendError(res, 'Failed to submit feedback', 500, error.message);
    }
  };

  // Get feedback for an event
  getEventFeedback = async (req, res) => {
    try {
      const { event_id } = req.params;
      const result = await Feedback.getEventFeedbackReport(event_id);
      return this.handleDatabaseResult(res, result, 'Event feedback report retrieved successfully');
    } catch (error) {
      console.error('Get event feedback error:', error);
      return this.sendError(res, 'Failed to retrieve event feedback', 500, error.message);
    }
  };

  // Get overall feedback statistics
  getFeedbackStats = async (req, res) => {
    try {
      const { college_id } = req.query;
      const result = await Feedback.getFeedbackStats(college_id);
      return this.handleDatabaseResult(res, result, 'Feedback statistics retrieved successfully');
    } catch (error) {
      console.error('Get feedback stats error:', error);
      return this.sendError(res, 'Failed to retrieve feedback statistics', 500, error.message);
    }
  };

  // Get feedback by rating range
  getFeedbackByRating = async (req, res) => {
    try {
      const { min_rating = 1, max_rating = 5, college_id } = req.query;
      let conditions = 'WHERE f.rating BETWEEN ? AND ?';
      let params = [min_rating, max_rating];

      if (college_id) {
        conditions += ' AND e.college_id = ?';
        params.push(college_id);
      }

      const query = `
        SELECT 
          f.*,
          e.event_name,
          e.event_type,
          s.student_name,
          c.college_name
        FROM feedback f
        JOIN registrations r ON f.registration_id = r.registration_id
        JOIN events e ON r.event_id = e.event_id
        JOIN students s ON r.student_id = s.student_id
        JOIN colleges c ON e.college_id = c.college_id
        ${conditions}
        ORDER BY f.rating DESC, f.feedback_date DESC
      `;

      const result = await executeQuery(query, params);

      return this.handleDatabaseResult(res, result, 'Feedback filtered by rating retrieved successfully');
    } catch (error) {
      console.error('Get feedback by rating error:', error);
      return this.sendError(res, 'Failed to retrieve feedback by rating', 500, error.message);
    }
  };
}

module.exports = new FeedbackController();
