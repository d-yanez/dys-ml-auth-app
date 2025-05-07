// src/infrastructure/routes/authRoutes.js
const express        = require('express');
const MeliController = require('../controllers/MeliController');
const apiKeyAuth     = require('../middlewares/apiKey');

module.exports = (logger) => {
  const router     = express.Router();
  const controller = new MeliController(logger);

  // Callback de ML (no protege con API-Key)
  router.get(
    '/redirect/auth/:clientId',
    (req, res) => controller.redirectAuth(req, res)
  );

  // Obtención de token (protege con API-Key)
  router.post(
    '/auth/token/:clientId',
    apiKeyAuth,
    (req, res) => controller.getToken(req, res)
  );

  return router;
};
