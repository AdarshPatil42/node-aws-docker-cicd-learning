const { validationResult } = require('express-validator');
const { errorResponse, internalServer } = require('../shared/generatedResponse');
const logger = require('../shared/logger');

const validateRequest = (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.error('error:', errors.array()[0]);
      logger.error(`Request validation error: ${errors.array()[0].msg}`);
      return errorResponse(res, 400, errors.array()[0].msg);
    }
    next();
  } catch (err) {
    console.error('error:', err);
    logger.error(`Request validation error: ${err.message}`);
    return internalServer(res, 'PSA02', err.message);
  }
};

module.exports = { validateRequest };
