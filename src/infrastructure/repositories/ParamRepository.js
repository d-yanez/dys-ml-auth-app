// src/infrastructure/repositories/ParamRepository.js
const Param = require('../models/Param');

class ParamRepository {
  async findByApplicationAndName(application, name) {
    return Param.findOne({ application, name }).exec();
  }

  async saveOrUpdate(application, name, type, value) {
    return Param.findOneAndUpdate(
      { application, name },
      { application, name, type, value },
      { upsert: true, new: true }
    ).exec();
  }
}

module.exports = new ParamRepository();
