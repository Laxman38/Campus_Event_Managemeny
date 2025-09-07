const Event = require('../models/Event');
const Registration = require('../models/Registration');

// Helper functions for responses
const sendSuccess = (res, data, message = 'Success', status = 200) => {
  return res.status(status).json({ success: true, message, data });
};

const sendError = (res, message = 'Error', status = 500, error = null) => {
  return res.status(status).json({ success: false, message, error });
};

const handleDatabaseResult = (res, result, successMessage = 'Success', notFoundMessage = 'Not found') => {
  if (!result || (Array.isArray(result) && result.length === 0)) {
    return sendError(res, notFoundMessage, 404);
  }
  return sendSuccess(res, result, successMessage);
};

// Optional validation handler if you have express-validator
const handleValidationErrors = (req, res) => {
  const { validationResult } = require('express-validator');
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 'Validation failed', 422, errors.array());
  }
  return null;
};

// ----- Controller functions -----

const getAllEvents = async (req, res) => {
  try {
    const { type, college_id } = req.query;
    let result;

    if (type) {
      result = await Event.findByType(type, college_id);
    } else if (college_id) {
      result = await Event.findByCollege(college_id);
    } else {
      result = await Event.findAll('ORDER BY start_date DESC');
    }

    return handleDatabaseResult(res, result, 'Events retrieved successfully');
  } catch (error) {
    console.error('Get events error:', error);
    return sendError(res, 'Failed to retrieve events', 500, error.message);
  }
};

const getEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Event.findWithStats(id);
    return handleDatabaseResult(res, result, 'Event retrieved successfully', 'Event not found');
  } catch (error) {
    console.error('Get event error:', error);
    return sendError(res, 'Failed to retrieve event', 500, error.message);
  }
};

const createEvent = async (req, res) => {
  try {
    const validationError = handleValidationErrors(req, res);
    if (validationError) return validationError;

    const eventData = { ...req.body };

    const result = await Event.create(eventData);

    if (result.success) {
      return sendSuccess(res, { event_id: result.data.insertId }, 'Event created successfully', 201);
    } else {
      return sendError(res, 'Failed to create event', 500, result.error);
    }
  } catch (error) {
    console.error('Create event error:', error);
    return sendError(res, 'Failed to create event', 500, error.message);
  }
};

const updateEvent = async (req, res) => {
  try {
    const validationError = handleValidationErrors(req, res);
    if (validationError) return validationError;

    const { id } = req.params;
    const updateData = { ...req.body };
    delete updateData.event_id;

    const result = await Event.update(id, updateData);
    return handleDatabaseResult(res, result, 'Event updated successfully', 'Event not found');
  } catch (error) {
    console.error('Update event error:', error);
    return sendError(res, 'Failed to update event', 500, error.message);
  }
};

const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Event.delete(id);
    return handleDatabaseResult(res, result, 'Event deleted successfully', 'Event not found');
  } catch (error) {
    console.error('Delete event error:', error);
    return sendError(res, 'Failed to delete event', 500, error.message);
  }
};

const getPopularityReport = async (req, res) => {
  try {
    const { college_id } = req.query;
    const result = await Event.getPopularityReport(college_id);
    return handleDatabaseResult(res, result, 'Event popularity report generated successfully');
  } catch (error) {
    console.error('Popularity report error:', error);
    return sendError(res, 'Failed to generate popularity report', 500, error.message);
  }
};

const registerStudent = async (req, res) => {
  try {
    const validationError = handleValidationErrors(req, res);
    if (validationError) return validationError;

    const { id } = req.params;
    const { student_id } = req.body;

    const result = await Registration.registerStudent(id, student_id);

    if (result.success) {
      return sendSuccess(res, result.data, result.message, 201);
    } else {
      const statusCode = result.error.includes('already registered') ? 409 : 400;
      return sendError(res, result.error, statusCode);
    }
  } catch (error) {
    console.error('Student registration error:', error);
    return sendError(res, 'Failed to register student', 500, error.message);
  }
};

const getEventRegistrations = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Registration.getEventRegistrations(id);
    return handleDatabaseResult(res, result, 'Event registrations retrieved successfully');
  } catch (error) {
    console.error('Get registrations error:', error);
    return sendError(res, 'Failed to retrieve registrations', 500, error.message);
  }
};

module.exports = {
  getAllEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  getPopularityReport,
  registerStudent,
  getEventRegistrations,
};
