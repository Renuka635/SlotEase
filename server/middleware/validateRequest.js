const { validationResult } = require('express-validator');

/**
 * Checks express-validator results and returns a 400 response with the first
 * human-readable validation message plus structured field errors.
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  const formatted = errors.array({ onlyFirstError: true }).map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return res.status(400).json({
    message: formatted[0].message,
    errors: formatted,
  });
};

module.exports = validateRequest;
