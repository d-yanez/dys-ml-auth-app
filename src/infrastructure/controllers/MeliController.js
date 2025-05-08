// src/infrastructure/controllers/MeliController.js
const GetRedirectAuthUseCase = require('../../useCases/GetRedirectAuthUseCase');
const GetTokenUseCase        = require('../../useCases/GetTokenUseCase');

class MeliController {
  constructor(logger) {
    this.logger           = logger;
    this.redirectUseCase  = new GetRedirectAuthUseCase(logger);
    this.tokenUseCase     = new GetTokenUseCase(logger);
  }

  // GET /redirect/auth/:clientId
  async redirectAuth(req, res) {
    const { clientId } = req.params;
    const { code }     = req.query;

    try {
      const accessToken = await this.redirectUseCase.execute(code, clientId);
      return res.json({ access_token: accessToken });
    } catch (err) {
      // err may have .status and .data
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
}

module.exports = MeliController;
