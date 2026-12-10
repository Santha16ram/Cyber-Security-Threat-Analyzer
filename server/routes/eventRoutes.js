const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', eventController.listEvents);
router.post('/ingest', eventController.ingestEvent);
router.post('/simulate', eventController.simulateAttack);

module.exports = router;
