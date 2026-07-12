import ApiError from '../utils/ApiError.js';

const sanitizeEmptyStrings = (value) => {
  if (value === '' || value === null || value === undefined) return undefined;
  return value;
};

const sanitizeQuery = (query) => {
  if (!query || typeof query !== 'object') return query;
  return Object.fromEntries(
    Object.entries(query).map(([key, val]) => [key, sanitizeEmptyStrings(val)])
  );
};

const validate = (schema, source = 'body') => (req, _res, next) => {
  const input = source === 'query' ? sanitizeQuery(req[source]) : req[source];
  const result = schema.safeParse(input);
  if (!result.success) {
    const errors = result.error.issues.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return next(new ApiError(400, 'Validation failed', errors));
  }

  // Express 5: req.query (and sometimes req.params) are read-only getters — cannot assign directly
  Object.defineProperty(req, source, {
    value: result.data,
    writable: true,
    configurable: true,
    enumerable: true,
  });

  return next();
};

export default validate;
