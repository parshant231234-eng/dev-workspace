import type { RequestHandler } from 'express';
import type { ZodTypeAny } from 'zod';

export function validateQuery<TSchema extends ZodTypeAny>(
  schema: TSchema,
): RequestHandler {
  return (req, _res, next) => {
    try {
      req.query = schema.parse(req.query) as typeof req.query;
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function validateBody<TSchema extends ZodTypeAny>(
  schema: TSchema,
): RequestHandler {
  return (req, _res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function validateParams<TSchema extends ZodTypeAny>(
  schema: TSchema,
): RequestHandler {
  return (req, _res, next) => {
    try {
      req.params = schema.parse(req.params) as typeof req.params;
      next();
    } catch (error) {
      next(error);
    }
  };
}
