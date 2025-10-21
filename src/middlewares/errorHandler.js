const { AppError } = require('../shared/appError');
const { errorResponse, internalServer } = require('../shared/generatedResponse');
const messages = require('../utils/constants/messages');

const errorHandler = (err, req, res, next) => {
  console.error('error:', err);
  if (err instanceof AppError) return errorResponse(res, err.statusCode || 500, err.message || messages.GENERIC.INTERNAL_ERROR);
  if (err?.name === 'SequelizeConnectionError') return errorResponse(res, 500, messages.DATABASE.CONNECTION_ERROR);
  if (err?.name === 'SequelizeUniqueConstraintError')
    return errorResponse(res, 400, err?.errors[0].message + '. ' + err?.parent.sqlMessage || messages.DATABASE.CONSTRAINT_VIOLATION_ERROR);
  if (err?.name === 'SequelizeForeignKeyConstraintError')
    return errorResponse(res, 400, messages.DATABASE.FOREIGN_KEY_CONSTRAINT_ERROR + ` Foreign key: ${err?.fields[0]}`);
  if (err?.name === 'SequelizeDatabaseError')
    return errorResponse(res, 400, err?.parent?.sqlMessage || messages.DATABASE.UNEXPECTED_DB_ERROR);
  if (err?.name === 'SequelizeValidationError')
    return errorResponse(res, 400, err.errors[0]?.message || messages.DATABASE.UNEXPECTED_DB_ERROR);
  return internalServer(res, err.customCode, messages.GENERIC.INTERNAL_ERROR);
};

module.exports = errorHandler;
