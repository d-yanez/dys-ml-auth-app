// src/infrastructure/services/MeliService.js
const axios            = require('axios');
const GetTokenUseCase  = require('../../useCases/GetTokenUseCase');

class MeliService {
  constructor(logger) {
    this.logger       = logger;
    this.tokenUseCase = new GetTokenUseCase(logger);
  }

  /**
   * Proxy genérico para cualquier endpoint de ML.
   * @param {string} clientId 
   * @param {string} mlPath Ej: "orders/12345" o "items/MLC12345"
   * @param {object} queryParams Cualquier query string recibido
   */
  async proxyRequest(clientId, mlPath, queryParams = {}) {
    // 1️⃣ Obtener token válido
    const token = await this.tokenUseCase.execute(clientId);

    // 2️⃣ Montar URL completo a ML
    const url = `https://api.mercadolibre.com/${mlPath}`;
    this.logger.info(`Proxy ML GET ${url}`, { clientId, queryParams });

    // 3️⃣ Llamar a ML con Bearer y pasar cualquier query string
    const response = await axios.get(url, {
      headers: { Authorization: `Bearer ${token}` },
      params:   queryParams
    });

    return response.data;
  }
}

module.exports = MeliService;
