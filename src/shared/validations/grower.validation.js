const { body, check } = require('express-validator');

const growerValidations = {
  createGrowerRule: [
    body('growerCode').notEmpty().withMessage('grower code is required'),
    body('growerName').notEmpty().withMessage('grower name is required'),
    body('fatherName').notEmpty().withMessage('father name is required'),
    body('mobileNumber')
      .notEmpty()
      .withMessage('Mobile number is required')
      .matches(/^(?:\+91|91)?[6789]\d{9}$/)
      .withMessage('Please provide valid Mobile number'),
    body('jlNumber').notEmpty().withMessage('jl number is required'),
    body('crop').notEmpty().withMessage('crop is required'),
    body('aadharNumber').notEmpty().withMessage('adhar_no is required'),
    body('varietyName').notEmpty().withMessage('variety name is required'),
    body('status').notEmpty().withMessage('status is required'),
  ],
};

module.exports = growerValidations;
