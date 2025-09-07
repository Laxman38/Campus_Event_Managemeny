const { validationResult } = require('express-validator');

class BaseController {
  // Handle validation errors
  handleValidationErrors(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array(),
        timestamp: new Date().toISOString()
      });
    }
    return null;
  }

  // Send success response
  sendSuccess(res, data, message = 'Operation successful', statusCode = 200) {
    res.status(statusCode).json({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    });
  }

  // Send error response
  sendError(res, message = 'Internal server error', statusCode = 500, error = null) {
    const response = {
      success: false,
      message,
      timestamp: new Date().toISOString()
    };

    if (error && process.env.NODE_ENV === 'development') {
      response.error = error;
    }

    res.status(statusCode).json(response);
  }

  // Handle database result
  handleDatabaseResult(res, result, successMessage, notFoundMessage = 'Resource not found') {
    if (!result || result.length === 0) {
      return this.sendError(res, notFoundMessage, 404);
    }
    return this.sendSuccess(res, result, successMessage);
  }
}

module.exports = BaseController;
