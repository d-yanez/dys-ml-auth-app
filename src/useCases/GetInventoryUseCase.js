// src/useCases/GetInventoryUseCase.js
const MeliService = require('../infrastructure/services/MeliService');

class GetInventoryUseCase {
  constructor(logger) {
    this.logger  = logger;
    this.service = new MeliService(logger);
  }

  /**
   * Obtiene el stock de fulfillment de un inventario.
   * @param {string} clientId
   * @param {string} inventoryId
   * @returns {Promise<any>}
   */
  async execute(clientId, inventoryId) {
    this.logger.info(`GetInventoryUseCase: inicio para clientId=${clientId}, inventoryId=${inventoryId}`);
    const path = `inventories/${inventoryId}/stock/fulfillment`;
    return this.service.proxyRequest(clientId, path, {});
  }
}

module.exports = GetInventoryUseCase;
