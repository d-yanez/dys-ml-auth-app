// src/infrastructure/models/Param.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const paramSchema = new Schema({
  application: { type: String, required: true },
  name:        { type: String, required: true },
  type:        { type: String, required: true },
  value:       { type: String, required: true },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Param', paramSchema);
