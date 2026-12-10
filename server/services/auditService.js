const AuditLog = require('../models/AuditLog');

async function recordAudit({ actorId, actorEmail, action, resourceType, resourceId, changes, requestId }) {
  try {
    await AuditLog.create({
      actorId,
      actorEmail,
      action,
      resourceType,
      resourceId: resourceId ? String(resourceId) : undefined,
      changes,
      requestId,
    });
  } catch (err) {
    console.error('Failed to write audit log:', err.message);
  }
}

module.exports = { recordAudit };
