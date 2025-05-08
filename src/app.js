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

// Monta SOLO estas rutas; el apiKeyAuth se aplica ruta a ruta
app.use('/', createAuthRoutes(logger));

const start = async () => {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  await connectDB(mongoUri, logger);
  app.listen(process.env.PORT, () =>
    logger.info(`dys-ml-auth-app escuchando en puerto ${process.env.PORT}`)
  );
};

start();
