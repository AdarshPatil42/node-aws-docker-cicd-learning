const winston = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');

const logLevels = {
  levels: {
    error: 0,
    warn: 1,
    info: 2,
  },
  colors: {
    error: 'red',
    warn: 'yellow',
    info: 'green',
  },
};

const logger = winston.createLogger({
  levels: logLevels.levels,
  level: 'info',
  transports: [
    new winston.transports.Console({
      level: 'info',
      format: winston.format.combine(
        winston.format.colorize({ all: true }),
        winston.format.timestamp(),
        winston.format.printf(({ timestamp, level, message }) => {
          return `[${timestamp}] ${level}: ${message}`;
        }),
      ),
    }),

    new DailyRotateFile({
      filename: 'logs/%DATE%-app.log',
      datePattern: 'YYYY-MM-DD',
      level: 'error',
      format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
      maxFiles: '15d',
    }),
  ],
});

winston.addColors(logLevels.colors);

module.exports = logger;
