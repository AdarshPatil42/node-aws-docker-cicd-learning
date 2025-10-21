const { body } = require('express-validator');
const { get } = require('../../routes');

const locAllotmentValidations = {
  regionAllotmentsRule: [
    body('yearId').notEmpty().withMessage('yearId is required').isUUID().withMessage('yearId must be a valid UUID'),
    body('seed_type').notEmpty().withMessage('Seed Type is required'),
    body('season').notEmpty().withMessage('season is required'),
    // body('addRegion').optional().isArray({ min: 1 }).withMessage('At least one Region ID is required'),
    // body('removeRegion').optional().isArray({ min: 1 }).withMessage('At least one Region ID is required'),
  ],
  getAllotmentRule: [
    body('yearId').notEmpty().withMessage('yearId is required').isUUID().withMessage('yearId must be a valid UUID'),
    body('seed_type').notEmpty().withMessage('Seed Type is required'),
    body('season').notEmpty().withMessage('season is required'),
  ],
};

module.exports = locAllotmentValidations;
