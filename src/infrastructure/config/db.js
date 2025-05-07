// src/infrastructure/config/db.js
const mongoose = require('mongoose');

/**
 * Conecta a MongoDB.
 * @param {string} uri - URI de conexión a MongoDB.
 * @param {object} logger - Instancia de Winston para logging.
 */
async function connectDB(uri, logger) {
  try {
    await mongoose.connect(uri, {
      useNewUrlParser:    true,
      useUnifiedTopology: true,
    });
    logger.info('✔️  Conectado a MongoDB');
  } catch (error) {
    logger.error('❌ Error al conectar a MongoDB:', error);
    process.exit(1);
  }
}

module.exports = { connectDB };
