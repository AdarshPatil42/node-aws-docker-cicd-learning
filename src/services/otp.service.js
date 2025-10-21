// const axios = require('axios');
const AWS = require('aws-sdk');
const { OTP } = require('../models');
const { AppError } = require('../shared/appError');
const crypto = require('crypto');

const sns = new AWS.SNS({ region: process.env.AWS_REGION });

// const headers = {
//   clientId: process.env.OTP_CLIENTID,
//   clientSecret: process.env.OTP_CLIENTSECRET,
//   'Content-Type': 'application/json',
// };

// const base_url = process.env.OTP_BASEURL;

class OTPService {
  static async sendOtp(mobile_number) {
    // const otp_code = crypto.randomInt(1000, 9999).toString();
    // const expires_at = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes from now

    // const otp = await OTP.create({ mobile_number, otp_code, expires_at });
    // // send OTP via AWS SNS
    // // await sns
    // //   .publish({
    // //     Message: `Your Pan Seed OTP is ${otp_code}`,
    // //     PhoneNumber: mobile_number, // must be in E.164 format (+911234567890)
    // //   })
    // //   .promise();
    // // console.log(otp);

    // return otp.id;

    return { orderId: '1234' };
  }
  //
  // static async verifyOtp({ mobile_number, otp_code }) {
  static async verifyOtp(data) {
    // const otp = await OTP.findOne({
    //   where: {
    //     mobile_number,
    //     is_used: false,
    //   },
    //   order: [['createdAt', 'DESC']],
    // });

    // if (!otp) {
    //   throw new AppError(500, 'Something went wrong');
    // }

    // if (otp.expires_at < new Date()) {
    //   throw new AppError(400, 'OTP has expired');
    // }

    // if (otp.otp_code !== otp_code) {
    //   throw new AppError(400, 'Invalid OTP');
    // }

    // await OTP.update({ is_used: true }, { where: { id: orderId } });
    // return true;

    return data.orderId == '1234' && data.otp == '1234';
  }

  static async resendOtp(data) {
    // try {
    //   const res = await axios.post(base_url + 'resend', data, { headers });
    //   return res.data;
    // } catch (error) {
    //   console.error(error);
    //   throw new Error('Something went wrong');
    // }
  }
}

module.exports = OTPService;
