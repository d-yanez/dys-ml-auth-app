// src/infrastructure/routes/authRoutes.js
const express       = require('express');
const MeliController = require('../controllers/MeliController');

module.exports = (logger) => {
  const router     = express.Router();
  const controller = new MeliController(logger);

  router.get(
    '/redirect/auth/:clientId',
    (req, res) => controller.redirectAuth(req, res)
  );

  router.post(
    '/auth/token/:clientId',
    (req, res) => controller.getToken(req, res)
  );

  return router;
};
