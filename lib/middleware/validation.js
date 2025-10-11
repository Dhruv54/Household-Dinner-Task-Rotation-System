import { ZodError } from 'zod';

export function validateRequest(schema) {
  return async (req, res, next) => {
    try {
      const validated = await schema.parseAsync(req.body);
      req.body = validated;
      if (next) return next();
      return true;
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));
        
        return res.status(400).json({
          error: 'Validation failed',
          details: errors,
        });
      }
      return res.status(400).json({ error: 'Invalid request data' });
    }
  };
}

export function validateQuery(schema) {
  return async (req, res, next) => {
    try {
      const validated = await schema.parseAsync(req.query);
      req.query = validated;
      if (next) return next();
      return true;
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));
        
        return res.status(400).json({
          error: 'Query validation failed',
          details: errors,
        });
      }
      return res.status(400).json({ error: 'Invalid query parameters' });
    }
  };
}

// Wrapper for API routes with validation
export function withValidation(handler, schema, type = 'body') {
  return async (req, res) => {
    try {
      if (type === 'body') {
        req.body = await schema.parseAsync(req.body);
      } else if (type === 'query') {
        req.query = await schema.parseAsync(req.query);
      }
      return handler(req, res);
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));
        
        return res.status(400).json({
          error: 'Validation failed',
          details: errors,
        });
      }
      return res.status(400).json({ error: 'Invalid request' });
    }
  };
}

