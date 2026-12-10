const Event = require('../models/Event');
const Detection = require('../models/Detection');
const Asset = require('../models/Asset');
const { enrichIP } = require('./enrichmentService');

const SEVERITY_SCORE_MAP = {
  low: 25,
  medium: 50,
  high: 75,
  critical: 95,
};

function calculateRiskScore({ severity, confidence, assetCriticality = 50, exposure = 50 }) {
  const sevScore = SEVERITY_SCORE_MAP[severity] || 50;
  const score = 0.35 * sevScore + 0.25 * confidence + 0.20 * assetCriticality + 0.20 * exposure;
  return Math.round(Math.min(100, Math.max(0, score)));
}

const KNOWN_BAD_IPS = new Set(['185.220.101.1', '45.155.205.99', '198.51.100.42']);

async function evaluateEvent(event) {
  const detections = [];
  const asset = event.host ? await Asset.findOne({ name: event.host }) : null;
  const assetCriticality = asset?.criticality ?? 50;
  const exposure = asset?.exposure ?? 50;

  // Rule TI-001: Signature / Known Malicious IP
  if (event.sourceIP && KNOWN_BAD_IPS.has(event.sourceIP)) {
    const enrichment = await enrichIP(event.sourceIP);
    const severity = 'high';
    const confidence = 90;
    detections.push(
      await Detection.create({
        threatType: 'Malware',
        sourceIP: event.sourceIP,
        indicator: event.sourceIP,
        severity,
        confidence,
        riskScore: calculateRiskScore({ severity, confidence, assetCriticality, exposure }),
        description: `Rule TI-001: Source IP ${event.sourceIP} matched known high-confidence threat intelligence indicator.`,
        affectedSystem: event.host || 'unknown',
        detector: { name: 'SignatureMatcher', version: '1.0', ruleId: 'TI-001' },
        eventIds: [event._id],
        enrichment,
        detectedAt: event.timestamp || new Date(),
      })
    );
  }

  // Rule AUTH-001 & AUTH-002: Brute force failed logins & success after burst
  if (event.source === 'authentication' && event.sourceIP) {
    const fiveMinsAgo = new Date(new Date(event.timestamp).getTime() - 5 * 60 * 1000);
    const recentFailures = await Event.find({
      source: 'authentication',
      sourceIP: event.sourceIP,
      outcome: 'failure',
      timestamp: { $gte: fiveMinsAgo, $lte: event.timestamp },
    }).select('_id');

    if (event.outcome === 'failure' && recentFailures.length >= 5) {
      const severity = 'high';
      const confidence = 85;
      detections.push(
        await Detection.create({
          threatType: 'Brute force',
          sourceIP: event.sourceIP,
          indicator: event.sourceIP,
          severity,
          confidence,
          riskScore: calculateRiskScore({ severity, confidence, assetCriticality, exposure }),
          description: `Rule AUTH-001: ${recentFailures.length} failed login attempts from ${event.sourceIP} within 5 minutes targeting ${event.user || 'unknown account'}.`,
          affectedSystem: event.host || 'auth-service',
          detector: { name: 'RuleEngine', version: '1.0', ruleId: 'AUTH-001' },
          eventIds: recentFailures.map((e) => e._id),
          enrichment: await enrichIP(event.sourceIP),
          detectedAt: event.timestamp || new Date(),
        })
      );
    } else if (event.outcome === 'success' && recentFailures.length >= 3) {
      const severity = 'critical';
      const confidence = 92;
      detections.push(
        await Detection.create({
          threatType: 'Brute force',
          sourceIP: event.sourceIP,
          indicator: event.sourceIP,
          severity,
          confidence,
          riskScore: calculateRiskScore({ severity, confidence, assetCriticality, exposure }),
          description: `Rule AUTH-002: Successful login for ${event.user || 'account'} from ${event.sourceIP} immediately following ${recentFailures.length} failed attempts.`,
          affectedSystem: event.host || 'auth-service',
          detector: { name: 'RuleEngine', version: '1.0', ruleId: 'AUTH-002' },
          eventIds: [...recentFailures.map((e) => e._id), event._id],
          enrichment: await enrichIP(event.sourceIP),
          detectedAt: event.timestamp || new Date(),
        })
      );
    }
  }

  // Rule APP-001: SQL Injection / XSS pattern in application logs
  if (event.source === 'application' && event.raw) {
    const rawStr = typeof event.raw === 'string' ? event.raw : JSON.stringify(event.raw);
    const isSqli = /(\bUNION\b|\bSELECT\b.*\bFROM\b|' OR '1'='1|--)/i.test(rawStr);
    const isXss = /(<script>|javascript:|onerror=)/i.test(rawStr);

    if (isSqli || isXss) {
      const severity = 'high';
      const confidence = 80;
      detections.push(
        await Detection.create({
          threatType: isSqli ? 'SQL injection' : 'Cross-site scripting',
          sourceIP: event.sourceIP,
          indicator: event.normalized?.route || 'application-endpoint',
          severity,
          confidence,
          riskScore: calculateRiskScore({ severity, confidence, assetCriticality, exposure }),
          description: `Rule APP-001: Suspicious ${isSqli ? 'SQL injection' : 'XSS'} payload pattern detected in application request.`,
          affectedSystem: event.host || 'web-app',
          detector: { name: 'RuleEngine', version: '1.0', ruleId: 'APP-001' },
          eventIds: [event._id],
          detectedAt: event.timestamp || new Date(),
        })
      );
    }
  }

  return detections;
}

module.exports = { evaluateEvent, calculateRiskScore };
