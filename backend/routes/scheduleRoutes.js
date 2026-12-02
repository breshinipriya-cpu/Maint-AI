const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');

router.get('/', authenticate, requireRole(['admin', 'technician']), scheduleController.getSchedules);
router.post('/', authenticate, requireRole(['admin']), scheduleController.createSchedule);
router.put('/:id/reschedule', authenticate, requireRole(['admin', 'technician']), scheduleController.reschedule);

module.exports = router;
