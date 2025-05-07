// src/useCases/GetRedirectAuthUseCase.js
const axios = require('axios');
const ParamRepo = require('../infrastructure/repositories/ParamRepository');

class GetRedirectAuthUseCase {
  constructor(logger) {
    this.logger = logger;
    this.repo   = ParamRepo;
  }

  /**
   * Intercambia el code de ML por access & refresh tokens,
   * usando clientId para buscar client_secret y redirect_uri.
   * @param {string} code 
   * @param {string} clientId 
   * @returns {Promise<string>} accessToken
   */
  async execute(code, clientId) {
    const logger = this.logger;
    try {
      logger.info(`GetRedirectAuthUseCase inicio para clientId=${clientId}`);

      // Obtener client_secret
      const secretParam = await this.repo.findByApplicationAndName(clientId, 'client_secret');
      if (!secretParam) {
        throw new Error(`No se encontró client_secret para ${clientId}`);
      }
      const clientSecret = secretParam.value;

      // Obtener redirect_uri
      const redirectParam = await this.repo.findByApplicationAndName(clientId, 'redirect_uri');
      if (!redirectParam) {
        throw new Error(`No se encontró redirect_uri para ${clientId}`);
      }
      const redirectUri = redirectParam.value;

      // Guardar el code_tg
      await this.repo.saveOrUpdate(clientId, 'code_tg', 'authorization_code', code);
      logger.info(`Guardado code_tg para ${clientId}`);

      // Preparar parámetros para ML
      const params = new URLSearchParams({
        grant_type:    'authorization_code',
        client_id:     clientId,
        client_secret: clientSecret,
        code,
        redirect_uri:  redirectUri
      });

      // Llamada a Mercado Libre
      const url = 'https://api.mercadolibre.com/oauth/token';
      logger.info(`POST ${url}`);
      const response = await axios.post(url, params.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      const { access_token, refresh_token } = response.data;
      logger.info(`Tokens recibidos para ${clientId}`);

      // Guardar access_token y refresh_token
      await this.repo.saveOrUpdate(clientId, 'access_token',    'authorization_code', access_token);
      await this.repo.saveOrUpdate(clientId, 'refresh_token',   'authorization_code', refresh_token);
      logger.info(`Tokens almacenados en DB para ${clientId}`);

      return access_token;
    } catch (error) {
      logger.error('Error en GetRedirectAuthUseCase:', error);
      throw error;
    }
  }
}

module.exports = GetRedirectAuthUseCase;
