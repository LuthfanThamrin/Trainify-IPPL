// middleware/validation.js
const FITNESS_CONSTANTS = require('../config/constants');

function validatePhotoUserData(req, res, next) {
  try {
    const userData = JSON.parse(req.body.userData || '{}');
    const errors = [];
    
    if (!userData.gender || !FITNESS_CONSTANTS.VALID_GENDERS.includes(userData.gender)) {
      errors.push('Gender harus: male atau female');
    }
    
    if (!userData.goal || !FITNESS_CONSTANTS.VALID_GOALS.includes(userData.goal)) {
      errors.push('Goal tidak valid');
    }
    
    if (userData.age !== undefined) {
      const age = parseInt(userData.age);
      if (isNaN(age) || age < 13 || age > 100) {
        errors.push('Umur harus antara 13-100 tahun');
      }
    }
    
    if (userData.height !== undefined) {
      const height = parseInt(userData.height);
      if (isNaN(height) || height < 100 || height > 250) {
        errors.push('Tinggi harus antara 100-250 cm');
      }
    }
    
    if (userData.weight !== undefined) {
      const weight = parseInt(userData.weight);
      if (isNaN(weight) || weight < 30 || weight > 300) {
        errors.push('Berat harus antara 30-300 kg');
      }
    }
    
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }
    
    req.userData = userData;
    next();
    
  } catch (error) {
    return res.status(400).json({ error: 'Invalid userData format' });
  }
}

function validateQuickUserData(req, res, next) {
  try {
    const userData = req.body.userData;
    const errors = [];
    
    if (!userData) {
      return res.status(400).json({ error: 'userData wajib diisi' });
    }
    
    const required = ['age', 'height', 'weight', 'gender', 'activityLevel', 'goal'];
    const missing = required.filter(field => !userData[field]);
    
    if (missing.length > 0) {
      return res.status(400).json({ error: 'Missing fields', missing });
    }
    
    const age = parseInt(userData.age);
    if (isNaN(age) || age < 13 || age > 100) errors.push('Umur tidak valid');
    
    const height = parseInt(userData.height);
    if (isNaN(height) || height < 100 || height > 250) errors.push('Tinggi tidak valid');
    
    const weight = parseInt(userData.weight);
    if (isNaN(weight) || weight < 30 || weight > 300) errors.push('Berat tidak valid');
    
    if (!FITNESS_CONSTANTS.VALID_GENDERS.includes(userData.gender)) errors.push('Gender tidak valid');
    if (!FITNESS_CONSTANTS.VALID_ACTIVITY_LEVELS.includes(userData.activityLevel)) errors.push('Activity level tidak valid');
    if (!FITNESS_CONSTANTS.VALID_GOALS.includes(userData.goal)) errors.push('Goal tidak valid');
    
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }
    
    next();
    
  } catch (error) {
    return res.status(500).json({ error: 'Validation failed' });
  }
}

module.exports = { validatePhotoUserData, validateQuickUserData };