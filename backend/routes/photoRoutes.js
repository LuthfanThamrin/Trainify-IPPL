// routes/photoRoutes.js
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth'); // ← ADD THIS
const upload = require('../middleware/upload');
const { validatePhotos } = require('../middleware/photoValidation');
const { validatePhotoUserData } = require('../middleware/validation');
const { handlePhotoAnalysis } = require('../controllers/photoAnalysisController');

router.post('/analyze',
  authenticateToken, // ← ADD THIS (protect route)
  upload.fields([
    { name: 'frontPhoto', maxCount: 1 },
    { name: 'sidePhoto', maxCount: 1 }
  ]),
  validatePhotos,
  validatePhotoUserData,
  handlePhotoAnalysis
);

module.exports = router;