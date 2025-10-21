const { body, param } = require('express-validator');
const { enums } = require('../../utils/enum/constants.json');

const mastersValidations = {
  createMasterRule: [
    body('name').notEmpty().withMessage('Name is required'),
    // body('regionIds').isArray({ min: 1 }).withMessage('At least one Region ID is required'),
  ],

  updateMasterRule: [
    param('id').notEmpty().withMessage('ID is required in params').isUUID().withMessage('ID must be a valid UUID'),
    body().custom((value, { req }) => {
      if (Object.keys(req.body).length === 0) {
        throw new Error('Request body cannot be empty');
      }
      return true;
    }),
    // body('name').notEmpty().withMessage('Name is required'),
  ],

  deleteMasterRule: [param('id').notEmpty().withMessage('ID is required in params').isUUID().withMessage('ID must be a valid UUID')],

  createZoneRule: [
    body('use_for').notEmpty().withMessage('Application Name is required'),
    body('code').notEmpty().withMessage('Code is required'),
    body('name').notEmpty().withMessage('Name is required'),
    // body('regionIds').isArray({ min: 1 }).withMessage('At least one Region ID is required'),
  ],

  createRegionRule: [
    body('code').notEmpty().withMessage('Code is required'),
    body('name').notEmpty().withMessage('Name is required'),
    body('zoneId').notEmpty().withMessage('zoneId is required').isUUID().withMessage('zoneId must be a valid UUID'),
    // body('territoryIds').isArray({ min: 1 }).withMessage('At least one Territory ID is required'),
  ],

  createBlockRule: [
    body('code').notEmpty().withMessage('Block Code is required'),
    body('name').notEmpty().withMessage('Block Name is required'),
    body('regionId').notEmpty().withMessage('regionId is required').isUUID().withMessage('regionId must be a valid UUID'),
    // body('villageIds').isArray({ min: 1 }).withMessage('At least one village ID is required'),
  ],

  createMdoHqRule: [
    body('code').notEmpty().withMessage('MDO HQ  Code is required'),
    body('name').notEmpty().withMessage('MDO HQ  Name is required'),
    body('districtId').notEmpty().withMessage('districtId is required').isUUID().withMessage('districtId must be a valid UUID'),
    // body('blockIds').isArray({ min: 1 }).withMessage('At least one block ID is required'),
  ],

  createDistrictRule: [
    body('code').notEmpty().withMessage('District Code is required'),
    body('name').notEmpty().withMessage('District Name is required'),
    // body('hqIds').isArray({ min: 1 }).withMessage('At least one MDO HQ ID is required'),
    body('territoryId').notEmpty().withMessage('territoryId is required').isUUID().withMessage('territoryId must be a valid UUID'),
  ],

  createTerritoryRule: [
    body('code').notEmpty().withMessage('Territory Code is required'),
    body('name').notEmpty().withMessage('Territory Name is required'),
    body('regionId').notEmpty().withMessage('regionId is required').isUUID().withMessage('regionId must be a valid UUID'),
    // body('districtIds').isArray({ min: 1 }).withMessage('At least one District ID is required'),
  ],

  createPlantRule: [body('code').notEmpty().withMessage('Code is required'), body('name').notEmpty().withMessage('Name is required')],

  createTermRule: [
    body('seed_type')
      .notEmpty()
      .withMessage('seed type is required')
      .isIn(enums.seedType)
      .withMessage(`seed type must be either ${Object.values(enums.seedType).join(', ')}`),
    body('yearId').notEmpty().withMessage('yearId is required').isUUID().withMessage('yearId must be a valid UUID'),
    body('season')
      .notEmpty()
      .withMessage('Season is required')
      .isIn(Object.values(enums.season))
      .withMessage(`season must be either ${Object.values(enums.season).join(', ')}`),
    body('cropId').notEmpty().withMessage('cropId is required').isUUID().withMessage('cropId must be a valid UUID'),
  ],
  updateTermRule: [
    body('seed_type')
      .optional()
      .isIn(enums.seedType)
      .withMessage(`seed type must be either ${Object.values(enums.seedType).join(', ')}`),
    body('season')
      .optional()
      .isIn(Object.values(enums.season))
      .withMessage(`season must be either ${Object.values(enums.season).join(', ')}`),
  ],
  createVillageRule: [
    body('code').notEmpty().withMessage('Code is required'),
    body('name').notEmpty().withMessage('Name is required'),
    body('blockId').notEmpty().withMessage('blockId is required').isUUID().withMessage('blockId must be a valid UUID'),
    // body('pincode').optional(),
  ],
  createCropRule: [
    // body('code').notEmpty().withMessage('Crop Code is required'),
    // body('prod_name').notEmpty().withMessage('Production Crop Name is required'),
    body('seed_type').notEmpty().withMessage('Seed Type is required'),
    // body('category').notEmpty().withMessage('Category is required'),
    // body('crm_name').notEmpty().withMessage('CRM Name is required'),
  ],
  createVarietyRule: [
    body('seed_type').notEmpty().withMessage('Seed Type is required'),
    body('cropId').notEmpty().withMessage('cropId is required').isUUID().withMessage('cropId must be a valid UUID'),
    // body('code').notEmpty().withMessage('Variety Code is required'),
    // body('prod_code').notEmpty().withMessage('Production Code is required'),
    // body('crm_code').notEmpty().withMessage('CRM Code is required'),
  ],
  createOrganizerRule: [
    body('name').notEmpty().withMessage('Name is required'),
    body('mobile_number')
      .notEmpty()
      .withMessage('Mobile number is required')
      .matches(/^(?:\+91|91)?[6789]\d{9}$/)
      .withMessage('Please provide valid Mobile number'),
    body('regionId').notEmpty().withMessage('regionId is required').isUUID().withMessage('regionId must be a valid UUID'),
    body('blockId').notEmpty().withMessage('blockId is required').isUUID().withMessage('blockId must be a valid UUID'),
    body('cropId').notEmpty().withMessage('cropId is required').isUUID().withMessage('cropId must be a valid UUID'),
    body('varietyId').notEmpty().withMessage('varietyId is required').isUUID().withMessage('varietyId must be a valid UUID'),
    body('villageId').notEmpty().withMessage('villageId is required').isUUID().withMessage('villageId must be a valid UUID'),
  ],
  createGrowerRule: [
    body('code').notEmpty().withMessage('Code is required'),
    body('name').notEmpty().withMessage('Name is required'),
    body('mobile_number')
      .notEmpty()
      .withMessage('Mobile number is required')
      .matches(/^(?:\+91|91)?[6789]\d{9}$/)
      .withMessage('Please provide valid Mobile number'),
    body('organizerId').notEmpty().withMessage('organizerId is required').isUUID().withMessage('organizerId must be a valid UUID'),
    body('tfsId').notEmpty().withMessage('tfsId is required').isUUID().withMessage('tfsId must be a valid UUID'),
    body('father_name').notEmpty().withMessage('Father name is required'),
    // body('aadhar_number').notEmpty().withMessage('Aadhaar number is required'),
    body('zoneId').notEmpty().withMessage('zoneId is required').isUUID().withMessage('zoneId must be a valid UUID'),
    body('regionId').notEmpty().withMessage('regionId is required').isUUID().withMessage('regionId must be a valid UUID'),
    body('blockId').notEmpty().withMessage('blockId is required').isUUID().withMessage('blockId must be a valid UUID'),
    body('villageId').notEmpty().withMessage('villageId is required').isUUID().withMessage('villageId must be a valid UUID'),
    body('accountNumber').notEmpty().withMessage('Account number is required'),
    body('bankName').notEmpty().withMessage('Bank name is required'),
    body('branchName').notEmpty().withMessage('Branch name is required'),
    body('ifscCode').notEmpty().withMessage('IFSC code is required'),
  ],
};

module.exports = mastersValidations;
