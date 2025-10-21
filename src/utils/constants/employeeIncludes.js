const {
  TREmployee,
  MSTDepartment,
  MSTSubDepartment,
  MSTRole,
  MSTEmployeeGrade,
  MSTEmployeeHQ,
  MSTDesignation,
  MSTCropType,
  MSTZone,
  MSTRegion,
  MSTTerritory,
  MSTDistrict,
  MSTMdoHq,
  MSTBlock,
  MSTVillage,
  MSTCrop,
  MSTVariety,
  MSTCBlock,
} = require('../../models');

const employeeIncludes = [
  {
    model: TREmployee,
    as: 'reportingManager',
    required: false,
    attributes: ['id', 'full_name', 'first_name', 'last_name'],
  },
  {
    model: TREmployee,
    as: 'assignees',
    required: false,
    attributes: ['id', 'full_name', 'first_name', 'last_name'],
  },
  {
    model: MSTDepartment,
    as: 'department',
    required: false,
    attributes: ['id', 'name'],
  },
  {
    model: MSTSubDepartment,
    as: 'subDept',
    required: false,
    attributes: ['id', 'name'],
  },
  {
    model: MSTRole,
    as: 'role',
    required: false,
    attributes: ['id', 'name', 'orgLevel'],
  },
  {
    model: MSTEmployeeGrade,
    as: 'grade',
    required: false,
    attributes: ['id', 'grade'],
  },
  {
    model: MSTEmployeeHQ,
    as: 'empHq',
    required: false,
    attributes: ['id', 'name'],
  },
  {
    model: MSTDesignation,
    as: 'designation',
    required: false,
    attributes: ['id', 'name'],
  },
  {
    model: MSTCropType,
    as: 'cropType',
    required: false,
    attributes: ['id', 'name'],
  },
  {
    model: MSTZone,
    as: 'zones',
    attributes: ['id', 'name'],
    through: { attributes: [] },
  },
  {
    model: MSTRegion,
    as: 'regions',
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
    model: MSTDistrict,
    as: 'districts',
    attributes: ['id', 'name'],
    through: { attributes: [] },
  },
  {
    model: MSTMdoHq,
    as: 'mdoHqs',
    attributes: ['id', 'name'],
    through: { attributes: [] },
  },
  {
    model: MSTBlock,
    as: 'blocks',
    attributes: ['id', 'name'],
    through: { attributes: [] },
  },
  {
    model: MSTVillage,
    as: 'villages',
    attributes: ['id', 'name'],
    through: { attributes: [] },
  },
  {
    model: MSTCrop,
    as: 'crops',
    attributes: ['id', 'name'],
    through: { attributes: [] },
  },
  {
    model: MSTVariety,
    as: 'varieties',
    attributes: ['id', 'name'],
    through: { attributes: [] },
  },
];

const getEmployeeIncludes = (includeCondition) => {
  const employeeIncludes = [
    {
      model: TREmployee,
      as: 'reportingManager',
      required: false,
      attributes: ['id', 'full_name', 'first_name', 'last_name'],
    },
    {
      model: TREmployee,
      as: 'assignees',
      required: false,
      attributes: ['id', 'full_name', 'first_name', 'last_name'],
    },
    {
      model: MSTDepartment,
      as: 'department',
      required: false,
      attributes: ['id', 'name'],
    },
    {
      model: MSTSubDepartment,
      as: 'subDept',
      required: false,
      attributes: ['id', 'name'],
    },
    {
      model: MSTRole,
      as: 'role',
      required: false,
      attributes: ['id', 'name', 'orgLevel'],
    },
    {
      model: MSTEmployeeGrade,
      as: 'grade',
      required: false,
      attributes: ['id', 'grade'],
    },
    {
      model: MSTEmployeeHQ,
      as: 'empHq',
      required: false,
      attributes: ['id', 'name'],
    },
    {
      model: MSTDesignation,
      as: 'designation',
      required: false,
      attributes: ['id', 'name'],
    },
    {
      model: MSTCropType,
      as: 'cropType',
      required: false,
      attributes: ['id', 'name'],
    },
    // {
    //   model: MSTZone,
    //   as: 'zones',
    //   attributes: ['id', 'name'],
    //   where: includeCondition?.zoneIds ? includeCondition.zoneIds : { is_deleted: false },
    //   required: false,
    //   through: { attributes: [] },
    // },
    // {
    //   model: MSTRegion,
    //   as: 'regions',
    //   attributes: ['id', 'name'],
    //   where: includeCondition?.regionIds ? includeCondition.regionIds : { is_deleted: false },
    //   required: false,
    //   through: { attributes: [] },
    // },
    {
      model: MSTTerritory,
      as: 'territories',
      required: false,
      attributes: ['id', 'name'],
      through: { attributes: [] },
    },
    {
      model: MSTDistrict,
      as: 'districts',
      required: false,
      attributes: ['id', 'name'],
      through: { attributes: [] },
    },
    {
      model: MSTMdoHq,
      as: 'mdoHqs',
      attributes: ['id', 'name'],
      through: { attributes: [] },
    },
    // {
    //   model: MSTBlock,
    //   as: 'blocks',
    //   attributes: ['id', 'name'],
    //   where: includeCondition?.blockIds ? includeCondition.blockIds : { is_deleted: false },
    //   required: false,
    //   through: { attributes: [] },
    // },
    {
      model: MSTVillage,
      as: 'villages',
      required: false,
      attributes: ['id', 'name'],
      through: { attributes: [] },
    },
    {
      model: MSTCrop,
      as: 'crops',
      required: false,
      attributes: ['id', 'name'],
      through: { attributes: [] },
    },
    {
      model: MSTVariety,
      as: 'varieties',
      required: false,
      attributes: ['id', 'name'],
      through: { attributes: [] },
    },
  ];

  if (includeCondition.zoneIds) {
    employeeIncludes.push({
      model: MSTZone,
      as: 'zones',
      attributes: ['id', 'name'],
      where: includeCondition.zoneIds,
      required: true,
      through: { attributes: [] },
    });
  } else {
    employeeIncludes.push({
      model: MSTZone,
      as: 'zones',
      attributes: ['id', 'name'],
      required: false,
      through: { attributes: [] },
    });
  }

  if (includeCondition.regionIds) {
    employeeIncludes.push({
      model: MSTRegion,
      as: 'regions',
      attributes: ['id', 'name'],
      where: includeCondition.regionIds,
      required: true,
      through: { attributes: [] },
    });
  } else {
    employeeIncludes.push({
      model: MSTRegion,
      as: 'regions',
      attributes: ['id', 'name'],
      required: false,
      through: { attributes: [] },
    });
  }

  if (includeCondition.blockIds) {
    employeeIncludes.push({
      model: MSTBlock,
      as: 'blocks',
      attributes: ['id', 'name'],
      where: includeCondition.blockIds,
      required: true,
      through: { attributes: [] },
    });
  } else {
    employeeIncludes.push({
      model: MSTBlock,
      as: 'blocks',
      attributes: ['id', 'name'],
      required: false,
      through: { attributes: [] },
    });
  }

  return employeeIncludes;
};

const employeePermissionIncludes = [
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
  {
    model: MSTVillage,
    as: 'villages',
    required: false,
    attributes: ['id', 'name'],
    through: { attributes: [] },
  },
  {
    model: MSTCrop,
    as: 'crops',
    required: false,
    attributes: ['id', 'name'],
    through: { attributes: [] },
  },
  {
    model: MSTVariety,
    as: 'varieties',
    required: false,
    attributes: ['id', 'name'],
    through: { attributes: [] },
  },
];

const employeeCrmPermissionIncludes = [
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
  {
    model: MSTDistrict,
    as: 'districts',
    required: false,
    attributes: ['id', 'name'],
    through: { attributes: [] },
  },
  {
    model: MSTCBlock,
    as: 'districtBlocks',
    required: false,
    attributes: ['id', 'name'],
    through: { attributes: [] },
  },
];

module.exports = { getEmployeeIncludes, employeePermissionIncludes, employeeCrmPermissionIncludes };
