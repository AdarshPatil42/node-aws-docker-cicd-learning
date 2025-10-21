const express = require('express');
const router = express.Router();
const { validateRequest } = require('../middlewares/validator.middleware');
const { authenticateToken } = require('../middlewares/auth.middleware');
const { createZoneRule, updateMasterRule } = require('../shared/validations/master.validation');
const {
  createZone,
  getAllZone,
  updateZone,
  deleteZone,
  getById,
  exportZones,
  exportZonesByAppName,
  sampleExcel,
  importZones,
  errorSampleExcel,
} = require('../controllers/mstZone.controller');
const multer = require('multer');
const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.post('/create', authenticateToken, createZoneRule, validateRequest, createZone);
router.get('/get', authenticateToken, getAllZone);
router.put('/update/:id', authenticateToken, updateMasterRule, validateRequest, updateZone);
router.get('/get/:id', authenticateToken, getById);
router.delete('/delete/:id', authenticateToken, deleteZone);
router.get('/export', authenticateToken, exportZones);
router.get('/export/:appName', authenticateToken, exportZonesByAppName);
router.get('/sample-import', authenticateToken, sampleExcel);
router.post('/import', authenticateToken, upload.single('file'), importZones);
router.post('/error-sample-excel', authenticateToken, errorSampleExcel);

module.exports = router;
