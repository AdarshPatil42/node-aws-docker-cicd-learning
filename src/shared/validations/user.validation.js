const { body, check } = require('express-validator');

const userValidations = {
  createUserRule: [
    body('first_name').notEmpty().withMessage('First name is required'),
    body('last_name').notEmpty().withMessage('Last name is required'),
    body('email').notEmpty().withMessage('email is required'),
    body('mobile_number')
      .notEmpty()
      .withMessage('Mobile number is required')
      .matches(/^(?:\+91|91)?[6789]\d{9}$/)
      .withMessage('Please provide valid Mobile number'),
    body('role_id').notEmpty().withMessage('Role is required'),
    body('department_id').notEmpty().withMessage('Department is required'),
    body('adhar_no').notEmpty().withMessage('adhar_no is required'),
    body('village').notEmpty().withMessage('village is required'),
    body('district').notEmpty().withMessage('district is required'),
    body('city').notEmpty().withMessage('city is required'),
  ],

  updateUserRule: [
    check('id').isUUID().withMessage('Invalid user ID'),
    body('first_name').optional().notEmpty().withMessage('First name cannot be empty'),
    body('last_name').optional().notEmpty().withMessage('Last name cannot be empty'),
  ],
  otpsendRule: [
    body('mobile_number')
      .notEmpty()
      .withMessage('Mobile number is required')
      .matches(/^(?:\+91|91)?[6789]\d{9}$/)
      .withMessage('Please provide valid Mobile number'),
  ],

  LoginUserRule: [
    body('mobile_number')
      .notEmpty()
      .withMessage('Mobile number is required')
      .matches(/^(?:\+91|91)?[6789]\d{9}$/)
      .withMessage('Please provide valid Mobile number'),
    body('otp')
      .notEmpty()
      .withMessage('OTP is required')
      .isNumeric()
      .withMessage('OTP must be a number')
      .isLength({ min: 4, max: 4 })
      .withMessage('OTP must be 4 digits long'),
    body('orderId').notEmpty().withMessage('orderId is required'),
  ],
};

module.exports = userValidations;
