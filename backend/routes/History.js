// routes/history.js
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { 
  getUserHistory, 
  getHistoryById, 
  deleteHistory,
  saveAnalysis  
} = require('../controllers/historyController');

// All routes protected with auth
router.use(authenticateToken);

// Save analysis result 
router.post('/', saveAnalysis);

// Get all history
router.get('/', getUserHistory);

// Get single history by ID
router.get('/:id', getHistoryById);

// Delete history
router.delete('/:id', deleteHistory);

module.exports = router;