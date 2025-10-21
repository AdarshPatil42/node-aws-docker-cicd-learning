const { body, check } = require('express-validator');
const { enums } = require('../../utils/enum/constants.json');

const organizerSelectionValidations = {
  addRemoveOrgRule: [
    body('yearId').notEmpty().withMessage('Year ID is required').isUUID().withMessage('Year ID must be a valid UUID'),
    body('seed_type')
      .notEmpty()
      .withMessage('Seed Type is required')
      .isIn(Object.values(enums.seedType))
      .withMessage(`Seed Type must be either ${Object.values(enums.seedType).join(', ')}`),
    body('season')
      .notEmpty()
      .withMessage('Season is required')
      .isIn(Object.values(enums.season))
      .withMessage(`Season must be either ${Object.values(enums.season).join(', ')}`),
    body('regionId').notEmpty().withMessage('Region ID is required').isUUID().withMessage('Region ID must be a valid UUID'),
    body('varietyIds').isArray({ min: 1 }).withMessage('At least one Variety ID is required'),
    // body('category').optional().isString().withMessage('Category must be a string'),
    body('addOrganizerIds').optional().isArray().withMessage('Organizer IDs must be an array'),
    body('removeOrganizerIds').optional().isArray().withMessage('Organizer IDs must be an array'),
  ],
};

module.exports = organizerSelectionValidations;
