const express = require('express');
const router = express.Router();
const { validateRequest } = require('../middlewares/validator.middleware');
const { sendOtp, empRegistration, login, logout } = require('../controllers/auth.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');
const { createEmployeeRule } = require('../shared/validations/employee.validation');

router.post('/register', authenticateToken, createEmployeeRule, validateRequest, empRegistration);
router.post('/admin/register', empRegistration);
router.post('/otpsend', sendOtp);
router.post('/verify', login);
router.get('/logout', authenticateToken, logout);

module.exports = router;
