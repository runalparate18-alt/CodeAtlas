const AppError = require('../utils/AppError');

/**
 * Validate req.body, req.params, and req.query against a Zod schema.
 */
const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse({
    body: req.body,
    params: req.params,
    query: req.query,
  });

  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.slice(1).join('.') || 'request',
      message: issue.message,
    }));
    return next(new AppError(details[0]?.message || 'Validation failed', 400, details));
  }

  if (result.data.body) req.body = result.data.body;
  if (result.data.params) req.params = result.data.params;
  if (result.data.query) req.query = result.data.query;
  return next();
};

module.exports = { validate };
