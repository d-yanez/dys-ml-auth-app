// src/infrastructure/controllers/MeliController.js
const GetRedirectAuthUseCase = require('../../useCases/GetRedirectAuthUseCase');
const GetTokenUseCase        = require('../../useCases/GetTokenUseCase');
const GetUserUseCase         = require('../../useCases/GetUserUseCase');
const GetItemUseCase         = require('../../useCases/GetItemUseCase');
const GetInventoryUseCase    = require('../../useCases/GetInventoryUseCase');
const GetOrderUseCase        = require('../../useCases/GetOrderUseCase');
const MeliService            = require('../services/MeliService');
const http                   = require('http');

class MeliController {
  constructor(logger) {
    this.logger           = logger;
    this.redirectUseCase  = new GetRedirectAuthUseCase(logger);
    this.tokenUseCase     = new GetTokenUseCase(logger);
    this.userUseCase      = new GetUserUseCase(logger);
    this.itemUseCase      = new GetItemUseCase(logger);
    this.inventoryUseCase = new GetInventoryUseCase(logger);
    this.orderUseCase     = new GetOrderUseCase(logger);
    this.meliService      = new MeliService(logger);
  }

  // GET /redirect/auth/:clientId?code=…
  async redirectAuth(req, res) {
    const { clientId } = req.params;
    const { code }     = req.query;
    try {
      const accessToken = await this.redirectUseCase.execute(code, clientId);
      return res.json({ access_token: accessToken });
    } catch (err) {
      const status = err.status || 500;
      const body   = err.data   || { error: err.message };
      this.logger.error(`redirectAuth error para ${clientId}:`, body);
      return res.status(status).json(body);
    }
  }

  // POST /auth/token/:clientId
  async getToken(req, res) {
    const { clientId } = req.params;
    try {
      const accessToken = await this.tokenUseCase.execute(clientId);
      return res.json({ access_token: accessToken });
    } catch (err) {
      const status = err.status || 500;
      const body   = err.data   || { error: err.message };
      this.logger.error(`getToken error para ${clientId}:`, body);
      return res.status(status).json(body);
    }
  }

  // GET /ml/:clientId/users/me
  async getUser(req, res) {
    const { clientId } = req.params;
    try {
      const data = await this.userUseCase.execute(clientId);
      return res.json(data);
    } catch (err) {
      this.logger.error(`getUser error para ${clientId}:`, err);
      return res.status(err.status || 500).json({ error: err.message || 'Error obteniendo usuario' });
    }
  }

  // GET /ml/:clientId/items/:itemId
  async getItem(req, res) {
    const { clientId, itemId } = req.params;
    try {
      const data = await this.itemUseCase.execute(clientId, itemId);
      return res.json(data);
    } catch (err) {
      const upstreamStatus = err && err.response ? err.response.status : undefined;
      if (Number.isInteger(upstreamStatus) && upstreamStatus >= 400 && upstreamStatus <= 599) {
        const message = http.STATUS_CODES[upstreamStatus] || 'Mercado Libre request failed';
        this.logger.error(`getItem error para ${clientId}/${itemId}:`, {
          status: upstreamStatus,
          message,
        });
        return res.status(upstreamStatus).json({
          error: 'ml_upstream_error',
          status: upstreamStatus,
          message,
        });
      }
      this.logger.error(`getItem error para ${clientId}/${itemId}:`, err);
      return res.status(err.status || 500).json({ error: err.message || 'Error obteniendo ítem' });
    }
  }

  // GET /ml/:clientId/inventories/:invId/stock/fulfillment
  async getInventory(req, res) {
    const { clientId, invId } = req.params;
    try {
      const data = await this.inventoryUseCase.execute(clientId, invId);
      return res.json(data);
    } catch (err) {
      this.logger.error(`getInventory error para ${clientId}/${invId}:`, err);
      return res.status(err.status || 500).json({ error: err.message || 'Error obteniendo inventario' });
    }
  }

  // GET /ml/:clientId/orders/:orderId
  async getOrder(req, res) {
    const { clientId, orderId } = req.params;
    try {
      const data = await this.orderUseCase.execute(clientId, orderId);
      return res.json(data);
    } catch (err) {
      this.logger.error(`getOrder error para ${clientId}/${orderId}:`, err);
      return res.status(err.status || 500).json({ error: err.message || 'Error obteniendo orden' });
    }
  }

  // GET /ml/:clientId/*    (proxy genérico)
  async proxyML(req, res) {
    const { clientId } = req.params;
    const mlPath       = req.params[0];
    const qs           = req.query;
    try {
      const data = await this.meliService.proxyRequest(clientId, mlPath, qs);
      return res.json(data);
    } catch (err) {
      const status = err.response?.status || 500;
      const body   = err.response?.data   || { error: err.message };
      this.logger.error(`proxyML error para ${clientId}/${mlPath}:`, body);
      return res.status(status).json(body);
    }
  }
}

module.exports = MeliController;
