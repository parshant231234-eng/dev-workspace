import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import type { ApiError } from '@vastrakart/shared';
import { AppError } from '../utils/api-error';

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(
    new AppError(
      'ROUTE_NOT_FOUND',
      `Endpoint ${req.method} ${req.originalUrl} was not found`,
      404,
    ),
  );
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    const payload: ApiError = {
      code: err.code,
      message: err.message,
      statusCode: err.statusCode,
      ...(err.fields ? { fields: err.fields } : {}),
    };
    res.status(err.statusCode).json({ success: false, error: payload });
    return;
  }

  if (err instanceof ZodError) {
    const payload: ApiError = {
      code: 'VALIDATION_ERROR',
      message: 'Please check the highlighted input fields.',
      statusCode: 400,
      fields: err.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      })),
    };
    res.status(400).json({ success: false, error: payload });
    return;
  }

  const unexpected: ApiError = {
    code: 'INTERNAL_SERVER_ERROR',
    message:
      process.env.NODE_ENV === 'production'
        ? 'An unexpected error occurred. Please try again.'
        : err instanceof Error
          ? err.message
          : 'Unknown server error',
    statusCode: 500,
  };
  res.status(500).json({ success: false, error: unexpected });
};
