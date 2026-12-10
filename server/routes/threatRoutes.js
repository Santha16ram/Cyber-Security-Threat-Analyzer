const express = require('express');
const router = express.Router();
const threatController = require('../controllers/threatController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', threatController.listThreats);
router.get('/:id', threatController.getThreat);
router.patch('/:id', threatController.updateThreat);

module.exports = router;
