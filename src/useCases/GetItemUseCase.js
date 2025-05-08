// src/useCases/GetItemUseCase.js
const MeliService = require('../infrastructure/services/MeliService');

class GetItemUseCase {
  constructor(logger) {
    this.logger  = logger;
    this.service = new MeliService(logger);
  }

  async execute(clientId, itemId) {
    this.logger.info(`GetItemUseCase: inicio para clientId=${clientId}, itemId=${itemId}`);
    const path = `items/${itemId}`;
    return this.service.proxyRequest(clientId, path, {});
  }
}

module.exports = GetItemUseCase;
