const { errorResponse, successResponse, internalServer } = require('../shared/generatedResponse');
const logger = require('../shared/logger');
const jwt = require('jsonwebtoken');
const messages = require('../utils/constants/messages');
const EmployeeService = require('../services/trEmployee.service');
const OTPService = require('../services/otp.service');
const SessionService = require('../services/session.service');

const empRegistration = async (req, res, next) => {
  try {
    const existingEmp = await EmployeeService.getByMobileNumber(req.body.mobile_number);
    if (existingEmp) {
      logger.warn(messages.EMPLOYEE.ALREADY_EXISTS);
      return errorResponse(res, 409, messages.EMPLOYEE.ALREADY_EXISTS);
    }
    const emp = await EmployeeService.empRegistration(req.body, req?.user?.id);
    logger.info(`Employee created with ID: ${emp.id}`);
    return successResponse(res, 201, messages.EMPLOYEE.CREATED_SUCCESS, emp);
  } catch (error) {
    logger.error(`Error selected user: ${error.message}`);
    error.customCode = 'PSA03';
    next(error);
  }
};

const adminRegistration = async (req, res, next) => {
  try {
    const existingEmp = await EmployeeService.getByMobileNumber(req.body.mobile_number);
    if (existingEmp) return errorResponse(res, 409, messages.EMPLOYEE.ALREADY_EXISTS);
    const emp = await EmployeeService.empRegistration(req.body, req?.user?.id);
    logger.info(`Employee created with ID: ${emp.id}`);
    return successResponse(res, 201, messages.EMPLOYEE.CREATED_SUCCESS, emp);
  } catch (error) {
    logger.error(`Error selected user: ${error.message}`);
    error.customCode = 'PSA03';
    next(error);
  }
};

const sendOtp = async (req, res) => {
  try {
    const existingEmp = await EmployeeService.getByMobileNumber(req.body.mobile_number);
    if (!existingEmp) {
      logger.warn(messages.EMPLOYEE.NOT_FOUND);
      return errorResponse(res, 404, messages.EMPLOYEE.NOT_FOUND);
    }
    if (existingEmp.is_active === false) return errorResponse(res, 401, messages.EMPLOYEE.EMPLOYEE_INACTIVE);
    const checkSession = await SessionService.getSessionByUserId(existingEmp.id);
    if (checkSession?.token) return errorResponse(res, 401, messages.AUTH.LOGGED_IN_CHECK);
    const otpResponse = await OTPService.sendOtp(req.body.mobile_number);
    logger.info(messages.OPT.OTP_SENDED_SUCCESS);
    return successResponse(res, 200, messages.OPT.OTP_SENDED_SUCCESS, otpResponse);
  } catch (error) {
    logger.error(`Error otpsend user: ${error.message}`);
    return internalServer(res, 'PSA04', messages.GENERIC.INTERNAL_ERROR);
  }
};

const login = async (req, res, next) => {
  try {
    const existingEmp = await EmployeeService.getByMobileNumber(req.body.mobile_number);
    if (!existingEmp) {
      logger.warn(messages.EMPLOYEE.NOT_FOUND);
      return errorResponse(res, 404, messages.EMPLOYEE.NOT_FOUND);
    }
    const verify = await OTPService.verifyOtp(req.body);
    if (!verify) return errorResponse(res, 400, messages.OPT.OTP_INVALID);
    if (verify) {
      const token = jwt.sign(
        {
          id: existingEmp.id,
          mobile_number: existingEmp.mobile_number,
          name: existingEmp.name,
          roleId: existingEmp.roleId,
          roleName: existingEmp?.role?.name,
          departmentId: existingEmp.departmentId,
        },
        process.env.JWT_SECRET_KEY,
      );
      const sessionResult = await SessionService.toggleSession(existingEmp.id, token, req.body?.device_token);
      if (sessionResult) return successResponse(res, 200, messages.AUTH.LOGIN_SUCCESS, { user: existingEmp, token });
    }
  } catch (error) {
    logger.error(`Error Login user: ${error.message}`);
    error.customCode = 'PSA05';
    next(error);
  }
};

const logout = async (req, res) => {
  try {
    const sessionResult = await SessionService.toggleSession(req?.user.id, null, null);
    if (sessionResult) return successResponse(res, 200, messages.AUTH.LOGOUT_SUCCESS);
  } catch (error) {
    logger.error(`Error logout user: ${error.message}`);
    return internalServer(res, 'PSA06', messages.GENERIC.INTERNAL_ERROR);
  }
};

module.exports = { empRegistration, sendOtp, login, logout };
