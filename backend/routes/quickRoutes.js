// routes/quickRoutes.js
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth'); 
const { validateQuickUserData } = require('../middleware/validation');
const { handleQuickAnalysis } = require('../controllers/quickAnalysisController');

router.post('/analyze',
  authenticateToken, 
  validateQuickUserData,
  handleQuickAnalysis
);

module.exports = router;
