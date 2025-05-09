// src/useCases/GetRedirectAuthUseCase.js
const axios      = require('axios');
const ParamRepo  = require('../infrastructure/repositories/ParamRepository');

class GetRedirectAuthUseCase {
  constructor(logger) {
    this.logger = logger;
    this.repo   = ParamRepo;
  }

  /**
   * Intercambia el code de ML por tokens.
   * @param {string} code 
   * @param {string} clientId 
   * @returns {Promise<string>} accessToken
   * @throws {Object} error con .status y .data
   */
  async execute(code, clientId) {
    const logger = this.logger;
    try {
      logger.info(`GetRedirectAuthUseCase: inicio para clientId=${clientId}`);

      // Obtener secretos de DB...
      const secretParam   = await this.repo.findByApplicationAndName(clientId, 'client_secret');
      const redirectParam = await this.repo.findByApplicationAndName(clientId, 'redirect_uri');
      if (!secretParam || !redirectParam) {
        throw { status: 400, data: { error: 'Faltan parámetros client_secret o redirect_uri' } };
      }
      const clientSecret = secretParam.value;
      const redirectUri  = redirectParam.value;

      // Guardar code_tg
      await this.repo.saveOrUpdate(clientId, 'code_tg', 'authorization_code', code);
      logger.info(`Guardado code_tg para ${clientId}`);

      // Llamada a ML
      const url = 'https://api.mercadolibre.com/oauth/token';
      const params = new URLSearchParams({
        grant_type:    'authorization_code',
        client_id:     clientId,
        client_secret: clientSecret,
        code,
        redirect_uri:  redirectUri
      });
      logger.info(`POST ${url}`);

      let response;
      try {
        response = await axios.post(url, params.toString(), {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });
      } catch (axiosErr) {
        // Loguea detalle de la respuesta de ML
        logger.error('Error en solicitud a ML (authorization_code):', {
          status: axiosErr.response?.status,
          data:   axiosErr.response?.data,
          msg:    axiosErr.message
        });
        // Lanza un objeto con status y body para el controller
        throw {
          status: axiosErr.response?.status || 500,
          data:   axiosErr.response?.data || { error: axiosErr.message }
        };
      }

      // Después de obtener response.data en GetRedirectAuthUseCase...
      const { access_token, refresh_token, expires_in } = response.data;
      const expiresAt = new Date(Date.now() + expires_in * 1000).toISOString();

      await this.repo.saveOrUpdate(clientId, 'access_token',             'authorization_code', access_token);
      await this.repo.saveOrUpdate(clientId, 'access_token_expires_at', 'authorization_code', expiresAt);
      await this.repo.saveOrUpdate(clientId, 'refresh_token',            'authorization_code', refresh_token);
      logger.info(`Tokens almacenados en DB para ${clientId}`);

      return access_token;

    } catch (err) {
      // Si ya traía status/data, lo redisparamos; si no, es un error inesperado
      if (err.status && err.data) {
        throw err;
      }
      logger.error('Error en GetRedirectAuthUseCase inesperado:', err);
      throw { status: 500, data: { error: 'Error interno al procesar redirectAuth' } };
    }
  }
}

module.exports = GetRedirectAuthUseCase;
