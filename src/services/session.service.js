const { Op } = require('sequelize');
const TRSession = require('../models/TRSession');

class SessionService {
  static async toggleSession(uId, token, device_token) {
    const session = await this.getSessionByUserId(uId);

    if (session) {
      return await session.update({ token, device_token });
    } else {
      return await TRSession.create({ userId: uId, token, device_token });
    }
  }

  static async getSessionByUserId(userId) {
    return await TRSession.findOne({
      where: { userId, is_deleted: false },
    });
  }

  static async getDeviceTokens(userIds) {
    return await TRSession.findAll({
      attributes: ['device_token', 'userId'],
      where: { is_deleted: false, userId: { [Op.in]: userIds } },
    });
  }
}

module.exports = SessionService;
