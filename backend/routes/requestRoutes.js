const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');

// Public/authenticated helper routes
router.post('/ai-triage', authenticate, requestController.aiTriage);
router.post('/check-duplicate', authenticate, requestController.checkDuplicatePreview);

// CRUD routes
router.post('/', authenticate, requestController.createRequest);
router.get('/', authenticate, requestController.getAllRequests);
router.get('/:id', authenticate, requestController.getRequestById);
router.put('/:id/status', authenticate, requireRole(['admin', 'technician']), requestController.updateStatus);
router.patch('/:id/status', authenticate, requireRole(['admin', 'technician']), requestController.updateStatus);

// Role-protected actions
router.put('/:id/override-priority', authenticate, requireRole(['admin']), requestController.overridePriority);
router.put('/:id/assign', authenticate, requireRole(['admin']), requestController.assignTechnician);
router.put('/:id/repair-proof', authenticate, requireRole(['technician', 'admin']), requestController.addRepairProof);
router.put('/:id/cost', authenticate, requireRole(['technician', 'admin']), requestController.updateCostTracking);
router.post('/:id/feedback', authenticate, requestController.submitFeedback);

module.exports = router;
