const { body, check } = require('express-validator');

const employeeValidations = {
  createEmployeeRule: [
    body('first_name').notEmpty().withMessage('First name is required'),
    body('last_name').notEmpty().withMessage('Last name is required'),
    body('mobile_number')
      .notEmpty()
      .withMessage('Mobile number is required')
      .matches(/^(?:\+91|91)?[6789]\d{9}$/)
      .withMessage('Please provide valid Mobile number'),
    body('departmentId').notEmpty().withMessage('Department is required'),
    body('roleId').notEmpty().withMessage('Role is required'),
    body('reporting_managerId').notEmpty().withMessage('Reporting manager is required'),
  ],
};

module.exports = employeeValidations;
