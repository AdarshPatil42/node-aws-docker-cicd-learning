const messages = require('../utils/constants/messages');

const successResponse = (res, statusCode, message, data = null) => {
  return res.status(statusCode).json({
    status: statusCode < 400,
    message,
    data,
  });
};

const errorResponse = (res, statusCode, message, data = null) => {
  return res.status(statusCode).json({
    status: false,
    message,
    data,
  });
};

const internalServer = (res, errorCode = 'UNKNOWN_ERROR', message = messages.GENERIC.INTERNAL_ERROR, data = null) => {
  return res.status(500).json({
    status: false,
    code: errorCode,
    message,
    data,
  });
};

module.exports = { successResponse, errorResponse, internalServer };
