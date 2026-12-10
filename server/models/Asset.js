const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    assetType: { type: String, enum: ['server', 'workstation', 'application', 'database', 'network'], default: 'server' },
    criticality: { type: Number, min: 0, max: 100, default: 50 },
    exposure: { type: Number, min: 0, max: 100, default: 50 },
    owner: { type: String, trim: true },
    environment: { type: String, enum: ['production', 'staging', 'development'], default: 'production' },
    identifiers: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Asset', assetSchema);
