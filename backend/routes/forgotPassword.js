const express = require('express');
const router = express.Router();
const { 
  requestPasswordReset, 
  resetPassword 
} = require('../controllers/forgotPasswordController');

// POST /api/forgot-password/request
router.post('/request', requestPasswordReset);

// POST /api/forgot-password/reset
router.post('/reset', resetPassword);

module.exports = router;