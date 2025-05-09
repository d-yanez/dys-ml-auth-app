// src/useCases/GetTokenUseCase.js
const axios     = require('axios');
const ParamRepo = require('../infrastructure/repositories/ParamRepository');

class GetTokenUseCase {
  constructor(logger) {
    this.logger = logger;
    this.repo   = ParamRepo;
  }

  /**
   * Obtiene un access_token válido, reusándolo hasta caducar.
   * @param {string} clientId
   * @returns {Promise<string>} accessToken
   */
  async execute(clientId) {
    const log   = this.logger;
    const now   = new Date();

    // 1️⃣ Leer de DB
    const tokenParam  = await this.repo.findByApplicationAndName(clientId, 'access_token');
    const expParam    = await this.repo.findByApplicationAndName(clientId, 'access_token_expires_at');
    const refreshParam= await this.repo.findByApplicationAndName(clientId, 'refresh_token');

    // 2️⃣ Si existe token y no expiró, devolverlo
    if (tokenParam && expParam) {
      const expiresAt = new Date(expParam.value);
      if (now < expiresAt) {
        log.info(`Reutilizando access_token válido para ${clientId}`);
        return tokenParam.value;
      }
      log.info(`access_token expirado para ${clientId}, renovando...`);
    }

    // 3️⃣ Necesitamos uno nuevo: obtener code_tg y client_secret
    const secretParam = await this.repo.findByApplicationAndName(clientId, 'client_secret');
    const codeTgParam = await this.repo.findByApplicationAndName(clientId, 'code_tg');
    if (!secretParam || !codeTgParam) {
      throw new Error(`Faltan parámetros para renovar token de ${clientId}`);
    }

    const params = new URLSearchParams({
      grant_type:    'client_credentials',
      client_id:     clientId,
      client_secret: secretParam.value,
      refresh_token: codeTgParam.value
    });

    // 4️⃣ Llamada a ML
    const url = 'https://api.mercadolibre.com/oauth/token';
    log.info(`POST ${url} (principal renovación token)`);
    let resp;
    try {
      resp = await axios.post(url, params.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });
    } catch (err) {
      log.error('Error al renovar token:', err.response?.data || err.message);
      throw err;
    }

    const { access_token, expires_in, refresh_token: newRefresh } = resp.data;
    // 5️⃣ Calcular expiración e ISOString
    const expiresAt = new Date(Date.now() + expires_in * 1000).toISOString();

    // 6️⃣ Guardar en DB
    await this.repo.saveOrUpdate(clientId, 'access_token',             'client_credentials', access_token);
    await this.repo.saveOrUpdate(clientId, 'access_token_expires_at', 'client_credentials', expiresAt);
    // Actualiza refresh si cambia
    if (newRefresh) {
      await this.repo.saveOrUpdate(clientId, 'refresh_token', 'client_credentials', newRefresh);
    }

    log.info(`Nuevo access_token almacenado y expirará en ${expiresAt} para ${clientId}`);
    return access_token;
  }
}

module.exports = GetTokenUseCase;
