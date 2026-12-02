const express = require('express');
const router = express.Router();
const technicianController = require('../controllers/technicianController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');

router.get('/', authenticate, requireRole(['admin', 'technician']), technicianController.getAllTechnicians);
router.get('/recommendations', authenticate, requireRole(['admin']), technicianController.getRecommendations);
router.get('/:id', authenticate, requireRole(['admin', 'technician']), technicianController.getTechnicianById);
router.post('/', authenticate, requireRole(['admin']), technicianController.createTechnician);
router.put('/:id', authenticate, requireRole(['admin', 'technician']), technicianController.updateTechnician);

module.exports = router;
