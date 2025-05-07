// src/useCases/GetTokenUseCase.js
const axios      = require('axios');
const ParamRepo  = require('../infrastructure/repositories/ParamRepository');

class GetTokenUseCase {
  constructor(logger) {
    this.logger = logger;
    this.repo   = ParamRepo;
  }

  /**
   * Obtiene un nuevo access_token usando el code_tg previamente guardado.
   * @param {string} clientId 
   * @returns {Promise<string>} accessToken
   */
  async execute(clientId) {
    const logger = this.logger;
    try {
      logger.info(`GetTokenUseCase inicio para clientId=${clientId}`);

      // 1️⃣ Obtener client_secret y code_tg de DB
      const secretParam = await this.repo.findByApplicationAndName(clientId, 'client_secret');
      const codeTgParam = await this.repo.findByApplicationAndName(clientId, 'code_tg');
      if (!secretParam || !codeTgParam) {
        throw new Error(`Faltan parámetros para ${clientId}: client_secret o code_tg`);
      }
      const clientSecret = secretParam.value;
      const codeTg       = codeTgParam.value;

      // 2️⃣ Preparar parámetros para ML
      const params = new URLSearchParams({
        grant_type:    'client_credentials',
        client_id:     clientId,
        client_secret: clientSecret,
        refresh_token: codeTg
      });

      // 3️⃣ Llamada a Mercado Libre
      const url = 'https://api.mercadolibre.com/oauth/token';
      logger.info(`POST ${url} con grant_type=client_credentials`);
      const response = await axios.post(url, params.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      const { access_token } = response.data;
      logger.info(`Nuevo access_token recibido para ${clientId}`);

      // 4️⃣ Guardar el access_token en DB
      await this.repo.saveOrUpdate(
        clientId,
        'access_token',
        'client_credentials',
        access_token
      );
      logger.info(`access_token almacenado en DB para ${clientId}`);

      return access_token;
    } catch (error) {
      logger.error('Error en GetTokenUseCase:', error);
      throw error;
    }
  }
}

module.exports = GetTokenUseCase;
