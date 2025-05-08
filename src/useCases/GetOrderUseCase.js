// src/useCases/GetOrderUseCase.js
const MeliService = require('../infrastructure/services/MeliService');

class GetOrderUseCase {
  constructor(logger) {
    this.logger  = logger;
    this.service = new MeliService(logger);
  }

  /**
   * Obtiene el detalle de una orden.
   * @param {string} clientId
   * @param {string} orderId
   * @returns {Promise<object>}
   */
  async execute(clientId, orderId) {
    this.logger.info(`GetOrderUseCase: inicio para clientId=${clientId}, orderId=${orderId}`);
    const path = `orders/${orderId}`;
    return this.service.proxyRequest(clientId, path, {});
  }
}

module.exports = GetOrderUseCase;
