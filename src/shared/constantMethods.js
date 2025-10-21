const { Op } = require('sequelize');
const { enums } = require('../utils/enum/constants.json');

/**
 * Applies check filters for rp_check, kp_check, etc.
 * Supports multiple values (array).
 * @param {string[] | string} values - The check types (["OPTIMAL", "EXCESS", "SHORTFALL"])
 * @returns {object | number} - Sequelize where clause filter
 */
const applyCheckFilter = (values) => {
  if (!Array.isArray(values)) values = [values];

  const conditions = values
    .map((value) => {
      if (value === enums.checkValue.OPTIMAL) return { [Op.eq]: 0 };
      if (value === enums.checkValue.EXCESS) return { [Op.lt]: 0 };
      if (value === enums.checkValue.SHORTFALL) return { [Op.gt]: 0 };
      return null;
    })
    .filter(Boolean);

  return conditions.length > 1 ? { [Op.or]: conditions } : conditions[0];
};

const fileTimestamp = () => {
  const now = new Date();
  const pad = (n) => n.toString().padStart(2, '0');
  const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
  return timestamp;
};

const getMonitoringStageName = (stageEnum) => {
  const monitoringStageLabels = {
    sowing: 'Sowing',
    nursery: 'Nersery Visit',
    tp: 'TP Visit',
    isolation: 'Isolation Risk',
    vegetative: 'Vegetative Visit',
    pre_flowering: 'Pre Flowering Roughing Visit',
    flowering_visit: 'Flowering Roughing Visit',
    pollination: 'Pollination',
    final_rouging: 'Final Roughing',
    cancelled: 'Cancelled Arrea',
    sample_check: 'Sample Check',
  };
  return monitoringStageLabels[stageEnum] || stageEnum;
};

module.exports = { applyCheckFilter, fileTimestamp, getMonitoringStageName };
