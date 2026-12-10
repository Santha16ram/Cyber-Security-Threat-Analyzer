const Detection = require('../models/Detection');
const { recordAudit } = require('../services/auditService');

exports.listThreats = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));

    const filter = {};
    if (req.query.severity) filter.severity = req.query.severity;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.threatType) filter.threatType = req.query.threatType;
    if (req.query.search) {
      filter.$or = [
        { sourceIP: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
        { affectedSystem: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      Detection.find(filter).sort({ detectedAt: -1 }).skip((page - 1) * limit).limit(limit),
      Detection.countDocuments(filter),
    ]);

    res.json({ success: true, data: { items, total, page, limit } });
  } catch (err) {
    next(err);
  }
};

exports.getThreat = async (req, res, next) => {
  try {
    const threat = await Detection.findById(req.params.id).populate('eventIds');
    if (!threat) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Threat not found.' } });
    }
    res.json({ success: true, data: threat });
  } catch (err) {
    next(err);
  }
};

exports.updateThreat = async (req, res, next) => {
  try {
    const { status, dispositionNote } = req.body;
    const threat = await Detection.findById(req.params.id);
    if (!threat) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Threat not found.' } });
    }

    const prevStatus = threat.status;
    if (status) threat.status = status;
    if (dispositionNote !== undefined) threat.dispositionNote = dispositionNote;
    threat.dispositionBy = req.user._id;
    await threat.save();

    await recordAudit({
      actorId: req.user._id,
      actorEmail: req.user.email,
      action: 'THREAT_UPDATED',
      resourceType: 'Detection',
      resourceId: threat._id,
      changes: { from: prevStatus, to: threat.status, dispositionNote },
    });

    res.json({ success: true, data: threat });
  } catch (err) {
    next(err);
  }
};
