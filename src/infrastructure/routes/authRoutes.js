// src/infrastructure/routes/authRoutes.js
const express        = require('express');
const MeliController = require('../controllers/MeliController');
const apiKeyAuth     = require('../middlewares/apiKey');

module.exports = (logger) => {
  const router     = express.Router();
  const controller = new MeliController(logger);

  // OAuth callback – no API key required
  router.get(
    '/redirect/auth/:clientId',
    (req, res) => controller.redirectAuth(req, res)
  );

  // Generate new token – protected by API key
  router.post(
    '/auth/token/:clientId',
    apiKeyAuth,
    (req, res) => controller.getToken(req, res)
  );

  // Dedicated endpoints – all protected by API key
  router.get(
    '/ml/:clientId/users/me',
    apiKeyAuth,
    (req, res) => controller.getUser(req, res)
  );

  router.get(
    '/ml/:clientId/items/:itemId',
    apiKeyAuth,
    (req, res) => controller.getItem(req, res)
  );

  router.get(
    '/ml/:clientId/inventories/:invId/stock/fulfillment',
    apiKeyAuth,
    (req, res) => controller.getInventory(req, res)
  );

  router.get(
    '/ml/:clientId/orders/:orderId',
    apiKeyAuth,
    (req, res) => controller.getOrder(req, res)
  );

  // Generic proxy – catches any other ML path
  router.get(
    '/ml/:clientId/*',
    apiKeyAuth,
    (req, res) => controller.proxyML(req, res)
  );

  return router;
};
