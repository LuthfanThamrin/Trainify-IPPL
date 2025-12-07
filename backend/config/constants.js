// config/constants.js
const FITNESS_CONSTANTS = {
  CALORIE_DEFICIT: 500,
  CALORIE_SURPLUS: 500,
  MUSCLE_GAIN_SURPLUS: 300,
  
  ACTIVITY_MULTIPLIERS: {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
  },
  
  PHOTO: {
    MAX_FILE_SIZE: 5 * 1024 * 1024,
    MIN_FILE_SIZE: 50 * 1024,
    MIN_WIDTH: 400,
    MIN_HEIGHT: 600,
    MIN_ASPECT_RATIO: 1.2,
    MAX_ASPECT_RATIO: 2.5,
    ALLOWED_MIME_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  },
  
  VALIDATION: {
    AGE_MIN: 13,
    AGE_MAX: 100,
    HEIGHT_MIN: 100,
    HEIGHT_MAX: 250,
    WEIGHT_MIN: 30,
    WEIGHT_MAX: 300
  },
  
  VALID_GENDERS: ['male', 'female'],
  VALID_ACTIVITY_LEVELS: ['sedentary', 'light', 'moderate', 'active', 'very_active'],
  VALID_GOALS: ['lose', 'maintain', 'gain', 'muscle'],
  
  VALID_BODY_TYPES: ['ectomorph', 'mesomorph', 'endomorph'],
  VALID_POSTURES: ['Baik', 'Cukup baik', 'Perlu perbaikan'],
  MAX_FOCUS_AREAS: 3,
  
  GEMINI: {
    TEMPERATURE: 0.2,
    TOP_P: 0.8,
    TOP_K: 20,
    MAX_OUTPUT_TOKENS: 2048,
    MAX_RETRIES: 3
  }
};

module.exports = FITNESS_CONSTANTS;