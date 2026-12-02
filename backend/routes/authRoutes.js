const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');

// Public authentication routes
router.post('/register', authController.register); // Public registration strictly assigns 'requester' role
router.post('/login', authController.login); // Standard authentication with email and password
router.get('/profile', authenticate, authController.getProfile);

// Administrator-only user & role management routes
router.get('/users', authenticate, requireRole(['admin']), authController.getAllUsers);
router.post('/users', authenticate, requireRole(['admin']), authController.adminCreateUser);
router.put('/users/:id/role', authenticate, requireRole(['admin']), authController.updateUserRole);

module.exports = router;
