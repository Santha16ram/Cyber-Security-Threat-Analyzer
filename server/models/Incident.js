const mongoose = require('mongoose');

const timelineEntrySchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    note: { type: String },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    actorName: { type: String },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    threatIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Detection' }],
    threatSource: { type: String, trim: true },
    affectedAsset: { type: String, trim: true },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      required: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
      index: true,
    },
    riskScore: { type: Number, min: 0, max: 100, default: 50 },
    analystId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    responseStatus: {
      type: String,
      enum: ['new', 'triage', 'investigating', 'escalated', 'resolved', 'closed', 'reopened'],
      default: 'new',
      index: true,
    },
    recommendations: [{ type: String }],
    timeline: [timelineEntrySchema],
    resolutionSummary: { type: String },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Incident', incidentSchema);
