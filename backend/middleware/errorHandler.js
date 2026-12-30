import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

export const notFoundHandler = (_req, _res, next) => {
  next(new ApiError(404, 'The page or item you asked for could not be found.'));
};

export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong. Please try again.';
  let errors = err.errors || null;

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'That image is too large. Please pick a photo under 5MB.';
    } else {
      message = 'We could not upload that photo. Please try another file.';
    }
  }

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'We could not find the item you requested.';
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = 'This information is already in use by another account.';
  }

  if (err.name === 'ValidationError') {
    statusCode = 400;
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    message = errors[0]?.message || 'Please check your details and try again.';
  }

  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Please sign in again to continue.';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has ended. Please sign in again.';
  }

  const response = {
    success: false,
    message: statusCode >= 500 ? 'Something went wrong. Please try again later.' : message,
    ...(errors && statusCode < 500 ? { errors } : {}),
  };

  if (statusCode >= 500) {
    console.error('[Server Error]', err);
  }

  res.status(statusCode).json(response);
};
