// src/infrastructure/routes/authRoutes.js
const express        = require('express');
const MeliController = require('../controllers/MeliController');
const apiKeyAuth     = require('../middlewares/apiKey');

module.exports = (logger) => {
  const router     = express.Router();
  const controller = new MeliController(logger);

  // ✅ Sin apiKeyAuth
  router.get('/redirect/auth/:clientId', (req, res) =>
    controller.redirectAuth(req, res)
  );

  // 🔒 Con apiKeyAuth
  router.post('/auth/token/:clientId',
    apiKeyAuth,
    (req, res) => controller.getToken(req, res)
  );

   // 🔒 Proxy genérico para ML (protegido con apiKey)
  router.get(
      '/ml/:clientId/*',
      apiKeyAuth,
      (req, res) => controller.proxyML(req, res)
  );

  return router;
};
