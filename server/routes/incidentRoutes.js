const express = require('express');
const router = express.Router();
const incidentController = require('../controllers/incidentController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', incidentController.listIncidents);
router.post('/', incidentController.createIncident);
router.get('/:id', incidentController.getIncident);
router.patch('/:id', incidentController.updateIncident);

module.exports = router;
