// src/useCases/GetUserUseCase.js
const MeliService = require('../infrastructure/services/MeliService');

class GetUserUseCase {
  constructor(logger) {
    this.logger  = logger;
    this.service = new MeliService(logger);
  }

  /**
   * Obtiene el perfil (vendedor/comprador) de Mercado Libre.
   * @param {string} clientId
   * @returns {Promise<object>}
   */
  async execute(clientId) {
    this.logger.info(`GetUserUseCase: inicio para clientId=${clientId}`);
    return this.service.proxyRequest(clientId, 'users/me', {});
  }
}

module.exports = GetUserUseCase;
