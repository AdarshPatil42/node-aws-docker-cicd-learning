const { body } = require('express-validator');

const prodPlanValidations = {
  getPlanRules: [
    body('yearId').notEmpty().withMessage('yearId is required').isUUID().withMessage('yearId must be a valid UUID'),
    body('seed_type').notEmpty().withMessage('Seed Type is required'),
  ],
};

module.exports = prodPlanValidations;
