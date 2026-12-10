const Event = require('../models/Event');
const { evaluateEvent } = require('../services/detectionEngine');

exports.listEvents = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const filter = {};
    if (req.query.source) filter.source = req.query.source;
    if (req.query.sourceIP) filter.sourceIP = req.query.sourceIP;

    const [items, total] = await Promise.all([
      Event.find(filter).sort({ timestamp: -1 }).skip((page - 1) * limit).limit(limit).select('-raw'),
      Event.countDocuments(filter),
    ]);

    res.json({ success: true, data: { items, total, page, limit } });
  } catch (err) {
    next(err);
  }
};

exports.ingestEvent = async (req, res, next) => {
  try {
    const { source, eventType, timestamp, host, sourceIP, destinationIP, user, outcome, raw, normalized } = req.body;
    if (!source || !eventType) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'source and eventType are required.' },
      });
    }

    const event = await Event.create({
      source,
      eventType,
      timestamp: timestamp ? new Date(timestamp) : new Date(),
      host,
      sourceIP,
      destinationIP,
      user,
      outcome: outcome || 'unknown',
      raw,
      normalized,
    });

    const detections = await evaluateEvent(event);

    res.status(201).json({
      success: true,
      data: { event, detectionsCreated: detections.length, detections },
    });
  } catch (err) {
    next(err);
  }
};

exports.simulateAttack = async (req, res, next) => {
  try {
    const { scenario = 'brute_force' } = req.body;
    const createdEvents = [];
    const createdDetections = [];
    const attackerIP = '198.51.100.42';

    if (scenario === 'brute_force') {
      for (let i = 0; i < 5; i++) {
        const ev = await Event.create({
          source: 'authentication',
          eventType: 'login_attempt',
          timestamp: new Date(Date.now() - (5 - i) * 10000),
          host: 'auth-gateway-01',
          sourceIP: attackerIP,
          user: 'admin@cstas.local',
          outcome: 'failure',
          raw: { simulated: true, attempt: i + 1 },
        });
        createdEvents.push(ev);
        createdDetections.push(...(await evaluateEvent(ev)));
      }
      const successEv = await Event.create({
        source: 'authentication',
        eventType: 'login_attempt',
        timestamp: new Date(),
        host: 'auth-gateway-01',
        sourceIP: attackerIP,
        user: 'admin@cstas.local',
        outcome: 'success',
        raw: { simulated: true, note: 'Success after burst' },
      });
      createdEvents.push(successEv);
      createdDetections.push(...(await evaluateEvent(successEv)));
    } else if (scenario === 'sqli') {
      const ev = await Event.create({
        source: 'application',
        eventType: 'http_request',
        timestamp: new Date(),
        host: 'web-portal-01',
        sourceIP: '203.0.113.77',
        user: 'anonymous',
        outcome: 'blocked',
        raw: "GET /api/users?id=1' OR '1'='1 HTTP/1.1",
        normalized: { route: '/api/users' },
      });
      createdEvents.push(ev);
      createdDetections.push(...(await evaluateEvent(ev)));
    }

    res.status(201).json({
      success: true,
      data: {
        scenario,
        eventsCreated: createdEvents.length,
        detectionsCreated: createdDetections.length,
        detections: createdDetections,
      },
    });
  } catch (err) {
    next(err);
  }
};
