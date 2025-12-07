// middleware/photoValidation.js
const sharp = require('sharp');
const FITNESS_CONSTANTS = require('../config/constants');

async function validatePhotoFile(file) {
  try {
    if (!file || !file.buffer) {
      return { valid: false, error: 'File foto tidak ditemukan' };
    }
    
    if (!FITNESS_CONSTANTS.PHOTO.ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return { valid: false, error: 'Format foto tidak didukung. Gunakan JPG, PNG, atau WEBP' };
    }
    
    if (file.size > FITNESS_CONSTANTS.PHOTO.MAX_FILE_SIZE) {
      return { valid: false, error: `Ukuran foto terlalu besar. Maksimal 5MB` };
    }
    
    if (file.size < FITNESS_CONSTANTS.PHOTO.MIN_FILE_SIZE) {
      return { valid: false, error: 'Ukuran foto terlalu kecil. Gunakan foto yang lebih jelas' };
    }
    
    const metadata = await sharp(file.buffer).metadata();
    
    if (metadata.width < FITNESS_CONSTANTS.PHOTO.MIN_WIDTH || 
        metadata.height < FITNESS_CONSTANTS.PHOTO.MIN_HEIGHT) {
      return { valid: false, error: `Resolusi terlalu rendah. Minimal 400x600px` };
    }
    
    const aspectRatio = metadata.height / metadata.width;
    if (aspectRatio < FITNESS_CONSTANTS.PHOTO.MIN_ASPECT_RATIO) {
      return { valid: false, error: 'Foto harus portrait (vertikal)' };
    }
    
    if (aspectRatio > FITNESS_CONSTANTS.PHOTO.MAX_ASPECT_RATIO) {
      return { valid: false, error: 'Rasio foto terlalu panjang' };
    }
    
    const stats = await sharp(file.buffer).grayscale().stats();
    if (stats.channels[0].mean < 30) {
      return { valid: false, error: 'Foto terlalu gelap' };
    }
    
    return { valid: true };
    
  } catch (error) {
    console.error('Photo validation error:', error);
    return { valid: false, error: 'Gagal memproses foto' };
  }
}

async function validatePhotos(req, res, next) {
  try {
    if (!req.files || !req.files.frontPhoto || !req.files.sidePhoto) {
      return res.status(400).json({ 
        error: 'Missing photos',
        message: 'Harap upload foto depan dan samping' 
      });
    }
    
    const frontPhoto = req.files.frontPhoto[0];
    const sidePhoto = req.files.sidePhoto[0];
    
    const frontValidation = await validatePhotoFile(frontPhoto);
    if (!frontValidation.valid) {
      return res.status(400).json({ 
        error: 'Invalid front photo',
        message: `Foto Depan: ${frontValidation.error}` 
      });
    }
    
    const sideValidation = await validatePhotoFile(sidePhoto);
    if (!sideValidation.valid) {
      return res.status(400).json({ 
        error: 'Invalid side photo',
        message: `Foto Samping: ${sideValidation.error}` 
      });
    }
    
    console.log('✅ Photo validation passed');
    next();
    
  } catch (error) {
    console.error('Photo validation middleware error:', error);
    res.status(500).json({ 
      error: 'Validation failed',
      message: 'Gagal memvalidasi foto' 
    });
  }
}

module.exports = { validatePhotoFile, validatePhotos };