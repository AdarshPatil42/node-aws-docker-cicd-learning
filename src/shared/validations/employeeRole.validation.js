const { body, check } = require('express-validator');

const employeeRoleValidations = {
  createEmpRule: [
    body('role_name').notEmpty().withMessage('org_level is required'),
    body('org_level').notEmpty().withMessage('org_level is required'),
  ],

  updateEmpRule: [
    body('id').notEmpty().withMessage('role id is required'),
    body('role_name').notEmpty().withMessage('org_level is required'),
    body('org_level').notEmpty().withMessage('org_level is required'),
  ],

  deleteEmpRule: [body('id').notEmpty().withMessage('role id is required')],
};

module.exports = employeeRoleValidations;
