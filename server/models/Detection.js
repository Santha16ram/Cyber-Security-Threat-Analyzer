const mongoose = require('mongoose');

const detectionSchema = new mongoose.Schema(
  {
    threatType: {
      type: String,
      enum: ['Malware', 'Phishing', 'DDoS', 'Brute force', 'SQL injection', 'Cross-site scripting', 'Anomaly'],
      required: true,
      index: true,
    },
    sourceIP: { type: String, trim: true },
    indicator: { type: String, trim: true },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      required: true,
      index: true,
    },
    confidence: { type: Number, min: 0, max: 100, default: 75 },
    riskScore: { type: Number, min: 0, max: 100, required: true },
    description: { type: String, required: true },
    affectedSystem: { type: String, trim: true },
    detector: {
      name: { type: String, required: true },
      version: { type: String, default: '1.0' },
      ruleId: { type: String },
    },
    eventIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }],
    enrichment: { type: mongoose.Schema.Types.Mixed },
    status: {
      type: String,
      enum: ['new', 'under_review', 'confirmed', 'false_positive', 'dismissed'],
      default: 'new',
      index: true,
    },
    dispositionNote: { type: String },
    dispositionBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    detectedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Detection', detectionSchema);
