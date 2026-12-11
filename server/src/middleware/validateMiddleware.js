const { validationResult } = require('express-validator');

function validateMiddleware(req, res, next) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    return res.status(400).json({
      errors: result.array().map(({ path, param, msg }) => ({
        field: path || param,
        message: msg,
      })),
    });
  }

  next();
}

module.exports = validateMiddleware;
