const multer = require('multer');
const multerS3 = require('multer-s3-v3');
const s3 = require('../utils/s3');
const { fileTimestamp } = require('../shared/constantMethods');
require('dotenv').config();

const FILE_SIZE_LIMIT = 50 * 1024 * 1024; // 50MB

const upload = multer({
  storage: multerS3({
    s3,
    bucket: process.env.AWS_BUCKET_NAME,
    acl: 'public-read',
    metadata: (req, file, cb) => {
      cb(null, { fieldName: file.fieldname });
    },
    key: (req, file, cb) => {
      const filename = `${req.body?.stage}_image/${req.body?.season}_${fileTimestamp()}/${file.originalname}`;
      cb(null, filename);
    },
  }),
  limits: { fileSize: FILE_SIZE_LIMIT },
});

module.exports = upload;
