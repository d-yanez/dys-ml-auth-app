// src/app.js
require('dotenv').config({ override: true });

const express = require('express');
const winston = require('winston');
const { connectDB } = require('./infrastructure/config/db');
const createAuthRoutes = require('./infrastructure/routes/authRoutes');

const app = express();
app.use(express.json());

// Logger Winston
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [ new winston.transports.Console() ],
});

// Middleware de API key
app.use((req, res, next) => {
  const apiKey = req.header('api-key');
  if (apiKey !== process.env.API_KEY) {
    logger.warn(`API_KEY inválida para ${req.path}`);
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
});

// Montar rutas pasando el logger al router
app.use('/', createAuthRoutes(logger));

const start = async () => {
  await connectDB(process.env.MONGO_URI, logger);
  app.listen(process.env.PORT, () =>
    logger.info(`dys-ml-auth-app escuchando en puerto ${process.env.PORT}`)
  );
};

start();
