const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');

router.get('/metrics', authenticate, requireRole(['admin']), analyticsController.getDashboardMetrics);
router.get('/export-excel', authenticate, requireRole(['admin']), analyticsController.exportExcel);
router.get('/export-pdf', authenticate, requireRole(['admin']), analyticsController.exportPDF);

module.exports = router;
