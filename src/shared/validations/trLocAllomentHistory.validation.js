const { body } = require('express-validator');

const AllotmentHistory = {
  createAllotmentHistoryRule: [body().isArray({ min: 1 }).withMessage('Input must be a non-empty array')],
  getAllotmentHistoryRule: [
    body('yearId').notEmpty().withMessage('yearId is required').isUUID().withMessage('yearId must be a valid UUID'),
    body('seed_type').notEmpty().withMessage('Seed Type is required'),
    body('season').notEmpty().withMessage('season is required'),
  ],
};

module.exports = AllotmentHistory;
