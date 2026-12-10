const Detection = require('../models/Detection');
const Incident = require('../models/Incident');
const Vulnerability = require('../models/Vulnerability');

exports.getSummary = async (req, res, next) => {
  try {
    const [
      totalThreats,
      activeIncidents,
      criticalAlerts,
      openVulnerabilities,
      threatsByCategory,
      severityCounts,
    ] = await Promise.all([
      Detection.countDocuments(),
      Incident.countDocuments({ responseStatus: { $nin: ['closed', 'resolved'] } }),
      Detection.countDocuments({ severity: 'critical' }),
      Vulnerability.countDocuments({ status: { $in: ['open', 'in_progress', 'reopened'] } }),
      Detection.aggregate([{ $group: { _id: '$threatType', count: { $sum: 1 } } }]),
      Detection.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]),
    ]);

    res.json({
      success: true,
      data: {
        totalThreats,
        activeIncidents,
        criticalAlerts,
        openVulnerabilities,
        threatsByCategory,
        severityCounts,
        refreshedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
};
