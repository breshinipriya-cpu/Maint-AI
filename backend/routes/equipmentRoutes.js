const express = require('express');
const router = express.Router();
const equipmentController = require('../controllers/equipmentController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');

router.get('/', authenticate, equipmentController.getAllEquipment);
router.get('/predictive-health', authenticate, requireRole(['admin']), equipmentController.getPredictiveAnalytics);
router.get('/scan/:assetTag', authenticate, equipmentController.getEquipmentByAssetTag);
router.get('/:id', authenticate, equipmentController.getEquipmentById);
router.post('/', authenticate, requireRole(['admin']), equipmentController.createEquipment);
router.put('/:id', authenticate, requireRole(['admin', 'technician']), equipmentController.updateEquipment);

module.exports = router;
