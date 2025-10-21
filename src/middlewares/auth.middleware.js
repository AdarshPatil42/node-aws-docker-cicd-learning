const jwt = require('jsonwebtoken');
const { errorResponse, internalServer } = require('../shared/generatedResponse');
const logger = require('../shared/logger');
const messages = require('../utils/constants/messages');
const SessionService = require('../services/session.service');

const authenticateToken = async (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return errorResponse(res, 401, messages.GENERIC.UNAUTHORIZED);

  try {
    const user = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const session_data = await SessionService.getSessionByUserId(user.id);

    if (session_data?.token === token) {
      req.user = user;
      next();
    } else {
      logger.error(`Request validation error: ${messages.GENERIC.UNAUTHORIZED}`);
      return errorResponse(res, 403, messages.GENERIC.UNAUTHORIZED);
    }
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError) {
      logger.error(`Invalid token: ${err.message}`);
      return errorResponse(res, 401, messages.GENERIC.UNAUTHORIZED);
    } else {
      logger.error(`Request validation error: ${err.message}`);
      return internalServer(res, 'PSA01', err.message);
    }
  }
};

module.exports = { authenticateToken };
