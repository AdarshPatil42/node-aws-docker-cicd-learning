const { Op, where, fn, col, literal } = require('sequelize');
const {
  TREmployee,
  MSTRole,
  MSTDepartment,
  MSTTerritory,
  MSTVillage,
  MSTBlock,
  MSTDistrict,
  MSTRegion,
  MSTZone,
  MSTCropType,
  MSTEmployeeGrade,
  MSTDesignation,
  MSTEmployeeHQ,
  MSTSubDepartment,
  MSTCVillage,
} = require('../models');
const sequelize = require('../config/db_connection');
const { AppError } = require('../shared/appError');
const TRSession = require('../models/TRSession');
const { getEmployeeIncludes, employeePermissionIncludes, employeeCrmPermissionIncludes } = require('../utils/constants/employeeIncludes');
const ExcelJS = require('exceljs');
const xlsx = require('xlsx');
const xlsxPopulate = require('xlsx-populate');
const { fileTimestamp } = require('../shared/constantMethods');
const { enums } = require('../utils/enum/constants.json');

const timestamp = new Date().toISOString().replace(/[:.-]/g, '');

class EmployeeService {
  static async empRegistration(empData, uId = null) {
    const user = await TREmployee.create({
      ...empData,
      created_by: uId,
    });
    return user;
  }

  static async getByMobileNumber(mobNo) {
    const existingUser = await TREmployee.findOne({
      where: { mobile_number: mobNo, is_deleted: false },
      attributes: { exclude: ['is_deleted', 'created_by', 'modified_by', 'createdAt', 'updatedAt'] },
      include: [
        {
          model: MSTRole,
          as: 'role',
          attributes: ['id', 'name'],
        },
        {
          model: MSTDepartment,
          as: 'department',
          attributes: ['id', 'name'],
        },
      ],
    });
    return existingUser;
  }

  static async empGetById(id) {
    return await TREmployee.findOne({
      where: { id, is_deleted: false },
      attributes: {
        exclude: [
          'is_deleted',
          'created_by',
          'modified_by',
          'createdAt',
          'updatedAt',
          'reporting_managerId',
          'departmentId',
          'subDepartmentId',
          'roleId',
          'gradeId',
          'employee_hqId',
          'designationId',
          'cropTypeId',
        ],
      },
      include: getEmployeeIncludes({}),
    });
  }

  static async empCrmPermissionGetById(id) {
    return await TREmployee.findOne({
      where: { id, is_deleted: false },
      attributes: {
        exclude: [
          'is_deleted',
          'created_by',
          'modified_by',
          'createdAt',
          'updatedAt',
          'reporting_managerId',
          'departmentId',
          'subDepartmentId',
          'roleId',
          'gradeId',
          'employee_hqId',
          'designationId',
          'cropTypeId',
        ],
      },
      include: [
        ...employeeCrmPermissionIncludes,
        {
          model: MSTZone,
          as: 'zones',
          required: false,
          attributes: ['id', 'name'],
          through: { attributes: [] },
        },
        {
          model: MSTRegion,
          as: 'regions',
          required: false,
          attributes: ['id', 'name'],
          through: { attributes: [] },
        },
        {
          model: MSTTerritory,
          as: 'territories',
          required: false,
          attributes: ['id', 'name'],
          through: { attributes: [] },
        },
      ],
    });
  }

  static async getAllEmp(filter, searchKey, page = 1, limit = 15, isExport = false) {
    const whereConditions = { is_deleted: false };
    const includeConditions = {};
    if (searchKey) {
      whereConditions[Op.or] = [
        { full_name: { [Op.like]: `%${searchKey}%` } },
        { mobile_number: { [Op.like]: `%${searchKey}%` } },
        { email: { [Op.like]: `%${searchKey}%` } },
        { code: { [Op.like]: `%${searchKey}%` } },
      ];
    }

    this.applyBasicFilters(whereConditions, filter);

    if (filter?.zoneIds?.length) includeConditions.zoneIds = { id: { [Op.in]: filter.zoneIds } };
    if (filter?.regionIds?.length) includeConditions.regionIds = { id: { [Op.in]: filter.regionIds } };
    if (filter?.blockIds?.length) includeConditions.blockIds = { id: { [Op.in]: filter.blockIds } };

    const offset = (page - 1) * limit;

    const exportIncludes = [
      {
        model: MSTDepartment,
        as: 'department',
        required: false,
        attributes: ['id', 'name'],
      },
      {
        model: MSTRole,
        as: 'role',
        required: false,
        attributes: ['id', 'name'],
      },
      {
        model: MSTDesignation,
        as: 'designation',
        required: false,
        attributes: ['id', 'name'],
      },
    ];

    let totalCount;
    if (!isExport) totalCount = await TREmployee.count({ where: whereConditions });
    const employees = await TREmployee.findAll({
      where: whereConditions,
      ...(isExport ? {} : { offset, limit }),
      attributes: {
        exclude: [
          'is_deleted',
          'created_by',
          'modified_by',
          'updatedAt',
          'reporting_managerId',
          'departmentId',
          'subDepartmentId',
          'roleId',
          'gradeId',
          'employee_hqId',
          'designationId',
          'cropTypeId',
        ],
      },
      order: [['createdAt', 'DESC']],
      include: isExport ? exportIncludes : getEmployeeIncludes(includeConditions),
    });

    const totalPages = Math.ceil(totalCount / limit);

    if (isExport) return employees;
    return {
      totalPages,
      currentPage: page,
      employees,
    };
  }

  static async getAllEmpPermissions(page = 1, limit = 15, filter = {}, searchKeyword = '') {
    const offset = (page - 1) * limit;
    const whereConditions = { is_deleted: false };
    const includeConditions = {
      zoneIds: null,
      regionIds: null,
      blockIds: null,
    };
    if (searchKeyword) {
      whereConditions[Op.or] = [{ full_name: { [Op.like]: `%${searchKeyword}%` } }, { code: { [Op.like]: `%${searchKeyword}%` } }];
    }

    this.applyBasicFilters(whereConditions, filter);

    if (filter?.department) {
      const deptResp = await MSTDepartment.findOne({ where: { name: filter.department, is_deleted: false }, attributes: ['id', 'name'] });
      whereConditions.departmentId = deptResp.id;
    }

    if (filter?.zoneIds?.length) includeConditions.zoneIds = { id: { [Op.in]: filter.zoneIds } };
    if (filter?.regionIds?.length) includeConditions.regionIds = { id: { [Op.in]: filter.regionIds } };
    if (filter?.blockIds?.length) includeConditions.blockIds = { id: { [Op.in]: filter.blockIds } };

    const totalCount = await TREmployee.count({ where: whereConditions });
    const employees = await TREmployee.findAll({
      where: whereConditions,
      limit,
      offset,
      attributes: {
        exclude: [
          'is_deleted',
          'created_by',
          'modified_by',
          'updatedAt',
          'reporting_managerId',
          'departmentId',
          'subDepartmentId',
          'roleId',
          'gradeId',
          'employee_hqId',
          'designationId',
          'cropTypeId',
        ],
      },
      order: [['createdAt', 'DESC']],
      include: [
        ...employeePermissionIncludes,
        {
          model: MSTZone,
          as: 'zones',
          required: false,
          attributes: ['id', 'name'],
          through: { attributes: [] },
          where: includeConditions.zoneIds,
        },
        {
          model: MSTRegion,
          as: 'regions',
          required: false,
          attributes: ['id', 'name'],
          through: { attributes: [] },
          where: includeConditions.regionIds,
        },
        {
          model: MSTBlock,
          as: 'blocks',
          required: false,
          attributes: ['id', 'name'],
          through: { attributes: [] },
          where: includeConditions.blockIds,
        },
      ],
    });

    const totalPages = Math.ceil(totalCount / limit);

    return {
      totalPages,
      currentPage: page,
      employees,
    };
  }

  static async getAllEmpCrmPermissions(page = 1, limit = 15, filter = {}, searchKeyword = '') {
    const offset = (page - 1) * limit;
    const whereConditions = { is_deleted: false };
    const includeConditions = {
      zoneIds: null,
      regionIds: null,
      territoryIds: null,
    };
    if (searchKeyword) {
      whereConditions[Op.or] = [{ full_name: { [Op.like]: `%${searchKeyword}%` } }, { code: { [Op.like]: `%${searchKeyword}%` } }];
    }

    this.applyBasicFilters(whereConditions, filter);

    if (filter?.department) {
      const deptResp = await MSTDepartment.findOne({ where: { name: filter.department, is_deleted: false }, attributes: ['id', 'name'] });
      whereConditions.departmentId = deptResp.id;
    }

    if (filter?.zoneIds?.length) includeConditions.zoneIds = { id: { [Op.in]: filter.zoneIds } };
    if (filter?.regionIds?.length) includeConditions.regionIds = { id: { [Op.in]: filter.regionIds } };
    if (filter?.territoryIds?.length) includeConditions.territoryIds = { id: { [Op.in]: filter.territoryIds } };

    const totalCount = await TREmployee.count({ where: whereConditions });
    const employees = await TREmployee.findAll({
      where: whereConditions,
      limit,
      offset,
      attributes: {
        exclude: [
          'is_deleted',
          'created_by',
          'modified_by',
          'updatedAt',
          'reporting_managerId',
          'departmentId',
          'subDepartmentId',
          'roleId',
          'gradeId',
          'employee_hqId',
          'designationId',
          'cropTypeId',
        ],
      },
      order: [['createdAt', 'DESC']],
      include: [
        ...employeeCrmPermissionIncludes,
        {
          model: MSTZone,
          as: 'zones',
          required: false,
          attributes: ['id', 'name'],
          through: { attributes: [] },
          where: includeConditions.zoneIds,
        },
        {
          model: MSTRegion,
          as: 'regions',
          required: false,
          attributes: ['id', 'name'],
          through: { attributes: [] },
          where: includeConditions.regionIds,
        },
        {
          model: MSTTerritory,
          as: 'territories',
          required: false,
          attributes: ['id', 'name'],
          through: { attributes: [] },
          where: includeConditions.territoryIds,
        },
      ],
    });

    const totalPages = Math.ceil(totalCount / limit);

    return {
      totalPages,
      currentPage: page,
      employees,
    };
  }

  static applyBasicFilters(whereConditions, filter) {
    if (!filter) return;
    const andConditions = [];

    // whereConditions.departmentId = filter.departmentIds?.length ? { [Op.in]: filter.departmentIds, [Op.ne]: null } : { [Op.ne]: null };

    if (filter.empIds?.length) whereConditions.id = { [Op.in]: filter.empIds };
    if (filter.departmentIds?.length) whereConditions.departmentId = { [Op.in]: filter.departmentIds };
    if (filter.roleIds?.length) whereConditions.roleId = { [Op.in]: filter.roleIds };
    // if (filter.cropTypeIds?.length) whereConditions.cropTypeId = { [Op.in]: filter.cropTypeIds };
    if (filter.designationIds?.length) whereConditions.designationId = { [Op.in]: filter.designationIds };
    if (filter.payroll !== undefined && filter.payroll !== null) whereConditions.payroll = filter.payroll;
    if (filter.is_active !== undefined && filter.is_active !== null) whereConditions.is_active = filter.is_active;
    if (filter.is_biometric !== undefined && filter.is_biometric !== null) whereConditions.is_biometric = filter.is_biometric;

    if (filter?.seedTypes?.length) {
      const seedConditions = filter.seedTypes.map((seedType) =>
        where(fn('JSON_CONTAINS', col('tr_employees.seed_types'), literal(`'["${seedType}"]'`)), true),
      );
      andConditions.push({ [Op.or]: seedConditions });
    }

    if (filter?.accessTypes?.length) {
      const accessConditions = filter.accessTypes.map((type) => literal(`JSON_CONTAINS(tr_employees.access_type, '["${type}"]')`));
      andConditions.push({ [Op.or]: accessConditions });
    }

    if (andConditions.length) {
      whereConditions[Op.and] = [...(whereConditions[Op.and] || []), ...andConditions];
    }
  }

  static async updateEmp(empData, empId, uId) {
    const transaction = await sequelize.transaction();
    try {
      const emp = await TREmployee.findOne({ where: { id: empId, is_deleted: false }, transaction });
      if (emp.is_active && empData.is_active !== undefined && empData.is_active === false) {
        await TREmployee.update(
          { reporting_managerId: emp.reporting_managerId, modified_by: uId },
          { where: { reporting_managerId: empId, is_deleted: false }, transaction },
        );
        empData.reporting_managerId = null;
        await TRSession.update({ token: null }, { where: { userId: empId, is_deleted: false }, transaction });
      }
      empData['full_name'] = `${empData.first_name} ${empData.last_name}`;
      const updatedEmp = await TREmployee.update(
        { ...empData, modified_by: uId },
        { where: { id: empId, is_deleted: false }, transaction },
      );
      await transaction.commit();
      return updatedEmp;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async deleteEmp(id, uId) {
    return await TREmployee.update({ is_deleted: true, modified_by: uId }, { where: { id, is_deleted: false } });
  }

  static async getManagers(dId, selectedOrgLevel) {
    return await TREmployee.findAll({
      where: { is_deleted: false },
      attributes: ['id', 'full_name', 'first_name', 'last_name'],
      include: [
        {
          model: MSTRole,
          as: 'role',
          required: true,
          attributes: ['id', 'name', 'orgLevel'],
          where: {
            is_deleted: false,
            [Op.or]: [
              {
                departmentId: dId,
                orgLevel: {
                  [Op.lte]: selectedOrgLevel,
                },
              },
              {
                departmentId: null,
                orgLevel: 0,
              },
            ],
          },
        },
      ],
    });
  }

  static async getEmpNames() {
    return await TREmployee.findAll({
      where: { is_deleted: false },
      attributes: ['id', 'full_name', 'first_name', 'last_name'],
    });
  }

  static async addPermission(data) {
    const transaction = await sequelize.transaction();
    try {
      const employee = await TREmployee.findOne({ where: { id: data.id, is_deleted: false }, transaction });
      if (!employee) throw new AppError(404, 'Employee not found');

      if (data?.zoneIds?.length) await employee.setZones(data.zoneIds, { transaction });
      if (data?.regionIds?.length) await employee.setRegions(data.regionIds, { transaction });
      if (data?.territoryIds?.length) await employee.setTerritories(data.territoryIds, { transaction });
      if (data?.districtIds?.length) await employee.setDistricts(data.districtIds, { transaction });
      if (data?.districtBlockIds?.length) {
        await employee.setDistrictBlocks(data.districtBlockIds, { transaction });
        const villages = await MSTCVillage.findAll({
          where: {
            blockId: { [Op.in]: data.districtBlockIds },
          },
          attributes: ['id'], // fetch only village id
          raw: true, // return plain objects, not model instances
        });
        // map to just array of ids
        const villageIds = villages.map((v) => v.id);
        console.log(villageIds.length);
        if (villageIds?.length) await employee.setDistrictVillages(villageIds, { transaction });
      }
      if (data?.mdoHqIds?.length) await employee.setMdoHqs(data.mdoHqIds, { transaction });
      if (data?.blockIds?.length) await employee.setBlocks(data.blockIds, { transaction });
      // if (data?.villageIds?.length) await employee.setVillages(data.villageIds, { transaction });
      if (data?.blockIds?.length) {
        const villages = await MSTVillage.findAll({
          where: {
            blockId: { [Op.in]: data.blockIds },
          },
          attributes: ['id'], // fetch only village id
          raw: true, // return plain objects, not model instances
        });
        // map to just array of ids
        const villageIds = villages.map((v) => v.id);
        console.log(villageIds.length);
        if (villageIds?.length) await employee.setVillages(villageIds, { transaction });
      }

      await transaction.commit();
      return employee;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // eslint-disable-next-line sonarjs/cognitive-complexity
  static async updatePermission(data) {
    const transaction = await sequelize.transaction();
    try {
      const employee = await TREmployee.findOne({ where: { id: data.id, is_deleted: false }, transaction });
      if (!employee) throw new AppError(404, 'Employee not found');

      if (data?.zoneIds) await employee.setZones(data.zoneIds, { transaction });
      if (data?.regionIds) await employee.setRegions(data.regionIds, { transaction });
      if (data?.territoryIds) await employee.setTerritories(data.territoryIds, { transaction });
      if (data?.districtIds) await employee.setDistricts(data.districtIds, { transaction });
      if (data?.districtBlockIds?.length) {
        await employee.setDistrictBlocks(data.districtBlockIds, { transaction });
        const villages = await MSTCVillage.findAll({
          where: {
            blockId: { [Op.in]: data.districtBlockIds },
          },
          attributes: ['id'], // fetch only village id
          raw: true, // return plain objects, not model instances
        });
        // map to just array of ids
        const villageIds = villages.map((v) => v.id);
        console.log(villageIds.length);
        if (villageIds?.length) await employee.setDistrictVillages(villageIds, { transaction });
      }
      if (data?.mdoHqIds) await employee.setMdoHqs(data.mdoHqIds, { transaction });
      if (data?.blockIds) await employee.setBlocks(data.blockIds, { transaction });
      // if (data?.villageIds) await employee.setVillages(data.villageIds, { transaction });
      if (data?.blockIds?.length) {
        const villages = await MSTVillage.findAll({
          where: {
            blockId: { [Op.in]: data.blockIds },
          },
          attributes: ['id'], // fetch only village id
          raw: true, // return plain objects, not model instances
        });
        // map to just array of ids
        const villageIds = villages.map((v) => v.id);
        console.log(villageIds.length);
        if (villageIds?.length) await employee.setVillages(villageIds, { transaction });
      }
      if (data?.cropIds?.length) await employee.setCrops(data.cropIds, { transaction });
      if (data?.varietyIds?.length) await employee.setVarieties(data.varietyIds, { transaction });
      if (data?.seedTypes?.length) await TREmployee.update({ seed_types: data.seedTypes }, { where: { id: employee.id }, transaction });

      await transaction.commit();
      return employee;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getAssignees(dId, selectedOrgLevel) {
    return await TREmployee.findAll({
      where: { is_deleted: false },
      attributes: ['id', 'full_name', 'first_name', 'last_name'],
      include: [
        {
          model: MSTRole,
          as: 'role',
          required: true,
          attributes: [],
          where: {
            is_deleted: false,
            departmentId: dId,
            orgLevel: {
              [Op.gt]: selectedOrgLevel,
            },
          },
        },
      ],
    });
  }

  static async updateAssignees(empId, addAssignees, removeAssignees, uId) {
    const transaction = await sequelize.transaction();
    try {
      if (addAssignees?.length) {
        const addPromises = addAssignees.map((assigneeId) =>
          TREmployee.update(
            { reporting_managerId: empId, modified_by: uId },
            {
              where: { id: assigneeId, is_deleted: false },
              transaction,
            },
          ),
        );
        await Promise.all(addPromises);
      }

      if (removeAssignees?.length) {
        const removePromises = removeAssignees.map((assigneeId) =>
          TREmployee.update(
            { reporting_managerId: null, modified_by: uId },
            {
              where: { id: assigneeId, is_deleted: false },
              transaction,
            },
          ),
        );
        await Promise.all(removePromises);
      }

      await transaction.commit();
      return true;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async exportEmployees(data) {
    try {
      const fileName = `Employee List_${fileTimestamp()}.xlsx`;
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Employee List');

      worksheet.columns = [
        { header: 'Sr.No', key: 'sr_no', width: 20 },
        { header: 'Name', key: 'full_name', width: 20 },
        { header: 'Employee Id', key: 'code', width: 20 },
        { header: 'Department', key: 'department', width: 20 },
        { header: 'Mobile', key: 'mobile_number', width: 20 },
        { header: 'Role', key: 'role', width: 15 },
        { header: 'Crop Type', key: 'cropType', width: 15 },
        { header: 'Payroll', key: 'payroll', width: 15 },
        { header: 'Biometric', key: 'biometric', width: 15 },
        { header: 'Status', key: 'status', width: 15 },
      ];

      worksheet.getRow(1).font = { bold: true };

      data.forEach((row, index) => {
        worksheet.addRow({
          sr_no: index + 1,
          full_name: row.full_name || '',
          code: row.code || '',
          department: row.department?.name || '',
          mobile_number: row.mobile_number || '',
          role: row.role?.name || '',
          cropType: row.cropType?.name || '',
          payroll: row.payroll ? 'On Role' : 'Off Role',
          biometric: row.biometric ? 'Yes' : 'No',
          status: row.is_active ? 'Active' : 'Inactive',
        });
      });

      const buffer = await workbook.xlsx.writeBuffer();
      return { buffer, fileName };
    } catch (error) {
      console.error('Export Error:', error);
      throw error;
    }
  }

  static async getTfsEmployees() {
    return await TREmployee.findAll({
      where: { is_deleted: false },
      attributes: ['id', 'full_name'],
      include: [
        {
          model: MSTRole,
          as: 'role',
          required: true,
          attributes: [],
          where: {
            is_deleted: false,
            orgLevel: { [Op.in]: [11] },
          },
        },
      ],
    });
  }

  static async getTSMByTerritoryIds(territoryIds) {
    return await TREmployee.findAll({
      where: { is_deleted: false },
      attributes: ['id', 'full_name'],
      include: [
        {
          model: MSTRole,
          as: 'role',
          required: true,
          attributes: [],
          where: {
            name: 'TSM',
            is_deleted: false,
          },
        },
        {
          model: MSTTerritory,
          as: 'territories',
          ...(territoryIds?.length && { where: { id: { [Op.in]: territoryIds }, is_deleted: false }, required: true }),
          attributes: [],
          through: { attributes: [] },
        },
      ],
    });
  }

  static async getMdoByTsmIds(tsmIds) {
    let whereClause = { is_deleted: false };
    if (tsmIds?.length) whereClause = { reporting_managerId: { [Op.in]: tsmIds } };

    return await TREmployee.findAll({
      where: whereClause,
      attributes: ['id', 'full_name'],
      include: [
        {
          model: MSTRole,
          as: 'role',
          required: true,
          attributes: [],
          where: {
            name: 'MDO',
            is_deleted: false,
          },
        },
      ],
    });
  }

  static async getVillagesByEmployeeId(employeeId) {
    return await TREmployee.findOne({
      where: { id: employeeId, is_deleted: false },
      attributes: [],
      include: [
        {
          model: MSTVillage,
          as: 'villages',
          attributes: ['id', 'name'],
          through: { attributes: [] },
        },
      ],
    });
  }

  static async getEmployeeRelationships(employeeId) {
    return await TREmployee.findOne({
      where: { id: employeeId, is_deleted: false },
      attributes: [],
      include: [
        {
          model: MSTDistrict,
          as: 'districts',
          attributes: ['id', 'name'],
        },
        {
          model: MSTBlock,
          as: 'blocks',
          attributes: ['id', 'name'],
        },
        {
          model: MSTVillage,
          as: 'villages',
          attributes: ['id', 'name'],
          through: { attributes: [] },
        },
        {
          model: MSTTerritory,
          as: 'territories',
          attributes: ['id', 'name'],
          through: { attributes: [] },
        },
        {
          model: MSTRegion,
          as: 'regions',
          attributes: ['id', 'name'],
        },
        {
          model: MSTZone,
          as: 'zones',
          attributes: ['id', 'name'],
        },
      ],
    });
  }

  static async sampleExcel() {
    // const whereClause = { is_deleted: false };
    const headerNames = [
      'Employee ID',
      'First Name',
      'Last Name',
      'Email',
      'Mobile',
      'Department',
      'Sub Department',
      'Employee Role',
      'Reporting Manager',
      'Designation',
      'Employee HQ',
      'Payroll',
      'Employee Grade',
      'Crop Type',
      'Status',
      'Biometric',
    ];

    const workbook = xlsx.utils.book_new();
    const worksheet = xlsx.utils.aoa_to_sheet([headerNames, ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '']]);
    xlsx.utils.book_append_sheet(workbook, worksheet, 'User Import');

    const cropType = await MSTCropType.findAll({ where: { is_deleted: false }, attributes: ['id', 'name'] });
    const cropTypeSheetData = cropType.map((r) => [r.name]);
    const cropTypeSheet = xlsx.utils.aoa_to_sheet(cropTypeSheetData);
    xlsx.utils.book_append_sheet(workbook, cropTypeSheet, 'CropType');

    const empGrade = await MSTEmployeeGrade.findAll({ where: { is_deleted: false }, attributes: ['id', 'grade'] });
    const empGradeSheetData = empGrade.map((r) => [r.grade]);
    const empGradeSheet = xlsx.utils.aoa_to_sheet(empGradeSheetData);
    xlsx.utils.book_append_sheet(workbook, empGradeSheet, 'EmpGrade');

    const department = await MSTDepartment.findAll({ where: { is_deleted: false }, attributes: ['id', 'name'] });
    const departmentSheetData = department.map((r) => [r.name]);
    const departmentSheet = xlsx.utils.aoa_to_sheet(departmentSheetData);
    xlsx.utils.book_append_sheet(workbook, departmentSheet, 'Department');

    const designation = await MSTDesignation.findAll({ where: { is_deleted: false }, attributes: ['id', 'name'] });
    const designationSheetData = designation.map((r) => [r.name]);
    const designationSheet = xlsx.utils.aoa_to_sheet(designationSheetData);
    xlsx.utils.book_append_sheet(workbook, designationSheet, 'Designation');

    const empHQ = await MSTEmployeeHQ.findAll({ where: { is_deleted: false }, attributes: ['id', 'name'] });
    const empHQSheetData = empHQ.map((r) => [r.name]);
    const empHQSheet = xlsx.utils.aoa_to_sheet(empHQSheetData);
    xlsx.utils.book_append_sheet(workbook, empHQSheet, 'EmpHQ');

    const payrollData = [
      {
        id: 0,
        name: 'On Roll',
      },
      {
        id: 1,
        name: 'Off Roll',
      },
    ];
    const payrolles = payrollData.map((r) => [r.name]);

    const buffer = xlsx.write(workbook, { bookType: 'xlsx', type: 'buffer' });
    const workbookPop = await xlsxPopulate.fromDataAsync(buffer);

    const cropTypeListSheet = workbookPop.sheet('CropType');
    cropTypeListSheet.hidden(true);

    const empGradeListSheet = workbookPop.sheet('EmpGrade');
    empGradeListSheet.hidden(true);

    const departmentListSheet = workbookPop.sheet('Department');
    departmentListSheet.hidden(true);

    const designationListSheet = workbookPop.sheet('Designation');
    designationListSheet.hidden(true);

    const empHQListSheet = workbookPop.sheet('EmpHQ');
    empHQListSheet.hidden(true);

    const UserImportSheet = workbookPop.sheet('User Import');
    const headerRow = UserImportSheet.range('A1:P1');
    headerRow.style({
      bold: true,
      fill: '1F7221',
      fontColor: 'FFFFFF',
      horizontalAlignment: 'center',
    });
    UserImportSheet.column('A').width(20);
    UserImportSheet.column('B').width(20);
    UserImportSheet.column('C').width(18);
    UserImportSheet.column('D').width(22);
    UserImportSheet.column('E').width(20);
    UserImportSheet.column('F').width(20);
    UserImportSheet.column('G').width(20);
    UserImportSheet.column('H').width(20);
    UserImportSheet.column('I').width(20);
    UserImportSheet.column('J').width(20);
    UserImportSheet.column('K').width(20);
    UserImportSheet.column('L').width(20);
    UserImportSheet.column('M').width(20);
    UserImportSheet.column('N').width(20);
    UserImportSheet.column('O').width(20);
    UserImportSheet.column('P').width(20);

    for (let i = 2; i < 11; i++) {
      UserImportSheet.cell(`E${i}`).dataValidation({
        type: 'custom',
        allowBlank: false,
        formula1: '=AND(ISNUMBER(E' + i + '),LEN(E' + i + ')=10)',
        showErrorMessage: true,
        errorTitle: 'Invalid Mobile Number',
        error: 'Please enter a valid 10-digit mobile number (numbers only).',
      });

      UserImportSheet.cell(`F${i}`).dataValidation({
        type: 'list',
        allowBlank: false,
        formula1: `Department!$A$1:$A${department.length}`,
        showErrorMessage: true,
        errorTitle: 'Invalid Department',
        error: 'Please select a Department from the dropdown list.',
      });

      UserImportSheet.cell(`J${i}`).dataValidation({
        type: 'list',
        allowBlank: false,
        formula1: `Designation!$A$1:$A${designation.length}`,
        showErrorMessage: true,
        errorTitle: 'Invalid Designation',
        error: 'Please select a Designation from the dropdown list.',
      });

      UserImportSheet.cell(`K${i}`).dataValidation({
        type: 'list',
        allowBlank: false,
        formula1: `EmpHQ!$A$1:$A${empHQ.length}`,
        showErrorMessage: true,
        errorTitle: 'Invalid EmpHQ',
        error: 'Please select a EmpHQ from the dropdown list.',
      });

      UserImportSheet.cell(`L${i}`).dataValidation({
        type: 'list',
        allowBlank: false,
        formula1: `"${payrolles.join(',')}"`,
        showErrorMessage: true,
        errorTitle: 'Invalid Payroll',
        error: 'Please select a Payroll from the dropdown list.',
      });

      UserImportSheet.cell(`M${i}`).dataValidation({
        type: 'list',
        allowBlank: false,
        formula1: `EmpGrade!$A$1:$A${empGrade.length}`,
        showErrorMessage: true,
        errorTitle: 'Invalid Emp Grade',
        error: 'Please select a Emp Grade from the dropdown list.',
      });

      UserImportSheet.cell(`N${i}`).dataValidation({
        type: 'list',
        allowBlank: false,
        formula1: `CropType!$A$1:$A${cropType.length}`,
        showErrorMessage: true,
        errorTitle: 'Invalid Crop Type',
        error: 'Please select a Crop Type from the dropdown list.',
      });

      UserImportSheet.cell(`O${i}`).dataValidation({
        type: 'list',
        formula1: '"true,false"',
        showErrorMessage: true,
        errorTitle: 'Invalid input',
        error: 'Please select true or false.',
      });

      UserImportSheet.cell(`P${i}`).dataValidation({
        type: 'list',
        formula1: '"true,false"',
        showErrorMessage: true,
        errorTitle: 'Invalid input',
        error: 'Please select true or false.',
      });
    }

    const finalBuffer = await workbookPop.outputAsync({ type: 'buffer' });
    return { finalBuffer, fileName: `User template_${timestamp}.xlsx` };
  }

  static async importEmployees(file, userId) {
    const fileExtension = file.originalname.split('.').pop().toLowerCase();
    if (fileExtension === 'xlsx' || fileExtension === 'csv') {
      const buffer = file.buffer;
      const workbook = xlsx.read(buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const columns = [
        'Employee ID',
        'First Name',
        'Last Name',
        'Email',
        'Mobile',
        'Department',
        'Sub Department',
        'Employee Role',
        'Reporting Manager',
        'Designation',
        'Employee HQ',
        'Payroll',
        'Employee Grade',
        'Crop Type',
        'Status',
        'Biometric',
      ];
      const worksheet = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName], {
        header: columns,
      });
      const headers = Object.keys(worksheet[0] || {});
      // console.log(headers);
      // console.log(columns);

      const missingColumns = columns.filter((col) => !headers.includes(col));

      if (missingColumns.length > 0) {
        throw new Error(`Required columns are missing ${missingColumns.join(', ')}`);
      }
      const importData = worksheet.slice(1);
      if (importData.length == 0) throw new Error('Data not found');

      const payrollData = [
        {
          id: 0,
          name: 'On Roll',
        },
        {
          id: 1,
          name: 'Off Roll',
        },
      ];
      const errorList = [];
      const successList = [];
      const BATCH_SIZE = 10;
      const newUsers = [];

      const promises = importData.map(async (row, index) => {
        const validateResult = await this._validateData(row);
        const errors = [];

        if (validateResult.isError) {
          errorList.push({
            row: index + 2,
            rowData: {
              firstName: row['First Name'],
              lastName: row['Last Name'],
              email: row['Email'],
              mobile: row['Mobile'],
            },
            message: [validateResult.message],
            datetime: new Date(),
          });
          return;
        }

        const cropTypeData = await this.validateValue({ name: row['Crop Type'] }, MSTCropType, ['name', 'id'], 'Crop Type', errors);
        const empGradeData = await this.validateValue(
          { grade: row['Employee Grade'] },
          MSTEmployeeGrade,
          ['grade', 'id'],
          'Employee Grade',
          errors,
        );
        const departmentData = await this.validateValue({ name: row['Department'] }, MSTDepartment, ['name', 'id'], 'Department', errors);
        const designationData = await this.validateValue(
          { name: row['Designation'] },
          MSTDesignation,
          ['name', 'id'],
          'Designation',
          errors,
        );
        const empHQData = await this.validateValue({ name: row['Employee HQ'] }, MSTEmployeeHQ, ['name', 'id'], 'Employee HQ', errors);
        const payData = payrollData.map((p) => p.name === row['Payroll']);
        let subDepartmentData = null;
        if (row['Sub Department']) {
          subDepartmentData = await this.validateValue(
            { name: row['Sub Department'] },
            MSTSubDepartment,
            ['name', 'id'],
            'Sub Department',
            errors,
          );
        }
        const empRoleData = await this.validateValue({ name: row['Employee Role'] }, MSTRole, ['name', 'id'], 'Employee Role', errors);
        const empData = await this.validateValue(
          { full_name: row['Reporting Manager'] },
          TREmployee,
          ['full_name', 'id'],
          'Reporting Manager',
          errors,
        );

        const userDataExists = await this.getByMobileNumber(`+91${row['Mobile']}`);
        if (userDataExists) {
          console.log(userDataExists);
          errorList.push({
            row: index + 2,
            rowData: {
              firstName: row['First Name'],
              lastName: row['Last Name'],
              email: row['Email'],
              mobile: row['Mobile'],
            },
            message: [`User already exists.`],
            datetime: new Date(),
          });
          return;
        }

        const newUser = {
          first_name: row['First Name'],
          last_name: row['Last Name'],
          full_name: `${row['First Name']} ${row['Last Name']}`,
          email: row['Email'],
          mobile_number: `+91${row['Mobile']}`,
          code: row['Employee ID'],
          reporting_managerId: empData?.id,
          departmentId: departmentData?.id,
          subDepartmentId: subDepartmentData?.id || null,
          roleId: empRoleData?.id,
          gradeId: empGradeData?.id,
          employee_hqId: empHQData?.id,
          designationId: designationData?.id,
          cropTypeId: cropTypeData?.id,
          payroll: payData?.id,
          is_active: row['Status'],
          is_biometric: row['Biometric'],
          created_by: userId,
        };

        successList.push({
          row: index + 2,
          rowData: {
            firstName: row['First Name'],
            lastName: row['Last Name'],
            email: row['Email'],
            mobile: row['Mobile'],
          },
          message: 'User added successfully',
          datetime: new Date(),
        });
        newUsers.push(newUser);
      });

      await Promise.all(promises);

      const transaction = await sequelize.transaction();
      try {
        const totalBatches = Math.ceil(newUsers.length / BATCH_SIZE);

        for (let i = 0; i < totalBatches; i++) {
          const batch = newUsers.slice(i * BATCH_SIZE, (i + 1) * BATCH_SIZE);
          await TREmployee.bulkCreate(batch, {
            transaction,
          });
        }
        await transaction.commit();
      } catch (err) {
        await transaction.rollback();
        console.error('Batch insert failed', err);
        throw new Error('User import failed to insert');
      }
      return { errorList, successList };
    }
  }

  static async _validateData(data) {
    console.log('Validating data:', data);
    const validateResult = {
      isError: false,
      isSuccess: true,
      message: '',
      missingFields: [],
    };

    const requiredFields = [
      'Employee ID',
      'First Name',
      'Last Name',
      'Email',
      'Mobile',
      'Department',
      // 'Sub Department',
      'Employee Role',
      'Reporting Manager',
      'Designation',
      'Employee HQ',
      'Payroll',
      'Employee Grade',
      // 'Crop Type',
      'Status',
      'Biometric',
    ];

    requiredFields.forEach((field) => {
      if (data[field] === undefined || data[field] === null || data[field] === '') {
        validateResult.missingFields.push(field);
      }
    });

    if (data['Status'] === 'true') {
      data['Status'] = true;
    } else if (data['Status'] === 'false') {
      data['Status'] = false;
    }

    if (data['Biometric'] === 'true') {
      data['Biometric'] = true;
    } else if (data['Biometric'] === 'false') {
      data['Biometric'] = false;
    }

    if (typeof data['Status'] !== 'boolean') {
      validateResult.missingFields.push('Status (must be true/false)');
    }

    if (typeof data['Biometric'] !== 'boolean') {
      validateResult.missingFields.push('Biometric (must be true/false)');
    }

    if (validateResult.missingFields.length > 0) {
      validateResult.isError = true;
      validateResult.isSuccess = false;
      validateResult.message = `Invalid data. Missing fields: ${validateResult.missingFields.join(', ')}`;
    }

    return validateResult;
  }

  static async _checkValueIsPresent(Model, whereclause, attributes) {
    const item = await Model.findOne({
      where: {
        ...whereclause,
        is_deleted: false,
      },
      attributes: attributes,
    });
    return item || null;
  }

  static async validateValue(whereclause, Model, attributes, displayName, errors) {
    const result = await this._checkValueIsPresent(Model, whereclause, attributes);
    if (result) {
      return result;
    } else {
      errors.push(`${displayName} ${Object.values(whereclause)[0]} not valid`);
    }
  }

  static async getTfsEmployeesByBlocks(body) {
    return await TREmployee.findAll({
      where: { is_deleted: false },
      attributes: ['id', 'full_name'],
      include: [
        {
          model: MSTBlock,
          as: 'blocks',
          required: true,
          attributes: ['id', 'name'],
          through: { attributes: [] },
          where: { id: { [Op.in]: body.blockIds } },
        },
      ],
    });
  }

  static async getEmpName(id) {
    const emp = await TREmployee.findOne({
      where: {
        id,
        is_deleted: false,
        is_active: true,
      },
      attributes: ['full_name'],
      include: [{ model: MSTRole, as: 'role', attributes: ['name'] }],
    });
    return emp;
  }

  static async getProdEmpIds(excludeUId, regionId) {
    const prodEmpIds = await TREmployee.findAll({
      where: {
        id: { [Op.ne]: excludeUId },
        is_deleted: false,
        is_active: true,
      },
      include: [
        {
          model: MSTDepartment,
          as: 'department',
          where: { is_deleted: false, name: enums.department.PRODUCTION },
          attributes: [],
        },
        {
          model: MSTRegion,
          as: 'regions',
          attributes: [],
          through: { attributes: [] },
          where: regionId ? { id: regionId } : {},
          required: !!regionId,
        },
      ],
      attributes: ['id'],
    });

    return prodEmpIds.map((emp) => emp.id);
  }

  static async getTfsEmployeesByRegions(regionIds) {
    return await TREmployee.findAll({
      where: { is_deleted: false },
      attributes: ['id', 'full_name'],
      include: [
        {
          model: MSTRegion,
          as: 'regions',
          required: true,
          attributes: [],
          through: { attributes: [] },
          where: { id: { [Op.in]: regionIds } },
        },
        {
          model: MSTRole,
          as: 'role',
          required: true,
          attributes: [],
          where: {
            is_deleted: false,
            orgLevel: { [Op.in]: [11] },
          },
        },
      ],
    });
  }
}

module.exports = EmployeeService;
