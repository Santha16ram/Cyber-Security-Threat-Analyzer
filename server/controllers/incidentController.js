const Incident = require('../models/Incident');
const Detection = require('../models/Detection');
const { recordAudit } = require('../services/auditService');

exports.listIncidents = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.responseStatus = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;

    const items = await Incident.find(filter)
      .populate('analystId', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
};

exports.getIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate('analystId', 'name email')
      .populate('threatIds');
    if (!incident) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Incident not found.' } });
    }
    res.json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
};

exports.createIncident = async (req, res, next) => {
  try {
    const { title, threatIds = [], threatSource, affectedAsset, severity = 'medium', priority = 'medium', riskScore = 50 } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Title is required.' } });
    }

    const incident = await Incident.create({
      title,
      threatIds,
      threatSource,
      affectedAsset,
      severity,
      priority,
      riskScore,
      analystId: req.user._id,
      responseStatus: 'new',
      recommendations: [
        'Verify affected account or host with the system owner.',
        'Review authentication and firewall logs around the detection window.',
        'Preserve relevant logs and rotate exposed credentials if compromise is confirmed.',
      ],
      timeline: [
        {
          action: 'INCIDENT_CREATED',
          note: 'Incident created from threat analysis.',
          actor: req.user._id,
          actorName: req.user.name,
        },
      ],
    });

    if (threatIds.length > 0) {
      await Detection.updateMany({ _id: { $in: threatIds } }, { status: 'under_review' });
    }

    await recordAudit({
      actorId: req.user._id,
      actorEmail: req.user.email,
      action: 'INCIDENT_CREATED',
      resourceType: 'Incident',
      resourceId: incident._id,
      changes: { title, severity, priority },
    });

    res.status(201).json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
};

exports.updateIncident = async (req, res, next) => {
  try {
    const { responseStatus, priority, analystId, note, resolutionSummary } = req.body;
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Incident not found.' } });
    }

    const changes = {};
    if (responseStatus && responseStatus !== incident.responseStatus) {
      changes.responseStatus = { from: incident.responseStatus, to: responseStatus };
      incident.responseStatus = responseStatus;
      if (responseStatus === 'resolved' || responseStatus === 'closed') {
        incident.resolvedAt = new Date();
      }
    }
    if (priority) {
      changes.priority = priority;
      incident.priority = priority;
    }
    if (analystId) {
      changes.analystId = analystId;
      incident.analystId = analystId;
    }
    if (resolutionSummary !== undefined) {
      incident.resolutionSummary = resolutionSummary;
    }

    incident.timeline.push({
      action: responseStatus ? `STATUS_${responseStatus.toUpperCase()}` : 'INCIDENT_UPDATED',
      note: note || resolutionSummary || 'Incident updated.',
      actor: req.user._id,
      actorName: req.user.name,
    });

    await incident.save();

    await recordAudit({
      actorId: req.user._id,
      actorEmail: req.user.email,
      action: 'INCIDENT_UPDATED',
      resourceType: 'Incident',
      resourceId: incident._id,
      changes,
    });

    const populated = await Incident.findById(incident._id).populate('analystId', 'name email').populate('threatIds');
    res.json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};
