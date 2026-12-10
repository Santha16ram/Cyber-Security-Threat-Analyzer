const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    source: {
      type: String,
      enum: ['authentication', 'firewall', 'system', 'application', 'network', 'simulated'],
      required: true,
    },
    eventType: { type: String, required: true, index: true },
    timestamp: { type: Date, default: Date.now, index: true },
    host: { type: String, trim: true, index: true },
    sourceIP: { type: String, trim: true, index: true },
    destinationIP: { type: String, trim: true },
    user: { type: String, trim: true },
    outcome: { type: String, enum: ['success', 'failure', 'blocked', 'unknown'], default: 'unknown' },
    raw: { type: mongoose.Schema.Types.Mixed },
    normalized: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
