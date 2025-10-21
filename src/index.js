require('dotenv').config();
const express = require('express');
const app = express();
const cors = require('cors');
const sequelize = require('./config/db_connection');
require('./cron/cronJobs');
const { errorResponse } = require('./shared/generatedResponse');
const messages = require('./utils/constants/messages');
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');

app.disable('x-powered-by');
// app.use(express.json());
app.use(express.json({ limit: '50mb' }));
const corsOptions = {
  origin: ['*', 'http://localhost:3040'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

app.use(cors(corsOptions));

// all routes
app.use('/api/v1', routes);
app.use(errorHandler);

// Page not found route
app.use((req, res, next) => {
  errorResponse(res, 404, messages.GENERIC.PAGE_NOT_FOUND);
});
const PORT = process.env.PORT;
// Start the server
try {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT} in "${process.env.NODE_ENV}" mode.`);
  });
} catch (err) {
  console.error(`Error starting server: ${err.message}`);
  process.exit(1);
}
