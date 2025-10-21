const { body, check } = require('express-validator');

const MstZoneValidations = {
  createMstZoneRule: [body('name').notEmpty().withMessage('zonename is required')],

  updateMstZoneRule: [body('name').notEmpty().withMessage('zonename is required')],

  deleteMstZoneRule: [body('id').notEmpty().withMessage('zone id is required')],
};

module.exports = MstZoneValidations;
