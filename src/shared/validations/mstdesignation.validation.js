const { body, check } = require('express-validator');

const MstDesignationValidations = {
  createMstDesignationRule: [body('designation').notEmpty().withMessage('designation is required')],

  updateMstDesignationRule: [body('designation').notEmpty().withMessage('designation is required')],

  deleteMstDesignationRule: [body('id').notEmpty().withMessage('designation id is required')],
};

module.exports = MstDesignationValidations;
