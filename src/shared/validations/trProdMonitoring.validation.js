const { body } = require('express-validator');
const { enums } = require('../../utils/enum/constants.json');

const productionMonitoring = {
  updateMonitoringRule: [
    body('yearId').notEmpty().withMessage('Year ID is required').isUUID().withMessage('Year ID must be a valid UUID'),
    // body('seed_type')
    //   .notEmpty()
    //   .withMessage('Seed Type is required')
    //   .isIn(Object.values(enums.seedType))
    //   .withMessage(`Seed Type must be either ${Object.values(enums.seedType).join(', ')}`),
    body('season')
      .notEmpty()
      .withMessage('Season is required')
      .isIn(Object.values(enums.season))
      .withMessage(`Season must be either ${Object.values(enums.season).join(', ')}`),
    body('regionId').notEmpty().withMessage('Region ID is required').isUUID().withMessage('Region ID must be a valid UUID'),
    body('varietyId').notEmpty().withMessage('Variety ID is required').isUUID().withMessage('Variety ID must be a valid UUID'),
    body('growerId').notEmpty().withMessage('Grower ID is required').isUUID().withMessage('Grower ID must be a valid UUID'),
  ],
};

module.exports = productionMonitoring;
