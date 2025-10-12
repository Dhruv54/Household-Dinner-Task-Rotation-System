import * as Sentry from '@sentry/nextjs';

export class ApiError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.name = 'ApiError';
  }
}

export function errorHandler(error, req, res) {
  // Log error to Sentry
  Sentry.captureException(error, {
    extra: {
      url: req.url,
      method: req.method,
      body: req.body,
      query: req.query,
      user: req.user?.email,
    },
  });

  // Handle known API errors
  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({
      error: error.message,
      details: error.details,
    });
  }

  // Handle Mongoose validation errors
  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map(err => ({
      field: err.path,
      message: err.message,
    }));

    return res.status(400).json({
      error: 'Validation failed',
      details: errors,
    });
  }

  // Handle Mongoose duplicate key errors
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern)[0];
    return res.status(409).json({
      error: 'Duplicate entry',
      message: `${field} already exists`,
    });
  }

  // Handle Mongoose cast errors
  if (error.name === 'CastError') {
    return res.status(400).json({
      error: 'Invalid ID format',
      message: 'The provided ID is not valid',
    });
  }

  // Default error response
  const statusCode = error.statusCode || 500;
  const message =
    process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : error.message;

  return res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV !== 'production' && { stack: error.stack }),
  });
}

// Async handler wrapper
export function asyncHandler(handler) {
  return async (req, res) => {
    try {
      await handler(req, res);
    } catch (error) {
      errorHandler(error, req, res);
    }
  };
}

// Not found handler
export function notFoundHandler(req, res) {
  return res.status(404).json({
    error: 'Not found',
    message: `Cannot ${req.method} ${req.url}`,
  });
}
