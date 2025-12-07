// controllers/photoAnalysisController.js
const { analyzePhotos } = require('../services/geminiVision');
const { generateWorkoutPlan } = require('../services/workoutGenerator');
const { generateMealPlan } = require('../services/mealPlanGenerator');
const { formatMealPlan, formatExercisePlan, buildAnalysisResponse, buildErrorResponse } = require('../utils/helpers');

async function handlePhotoAnalysis(req, res) {
  try {
    console.log('📸 Photo analysis started');
    
    const userData = req.userData;
    const frontPhoto = req.files.frontPhoto[0];
    const sidePhoto = req.files.sidePhoto[0];
    
    const photoAnalysis = await analyzePhotos(frontPhoto, sidePhoto, userData);
    
    if (photoAnalysis.error) {
      return res.status(400).json(buildErrorResponse('Invalid photo', photoAnalysis.error));
    }
    
    const workoutPlan = await generateWorkoutPlan(userData, photoAnalysis.bodyAnalysis);
    const mealPlan = await generateMealPlan(userData);
    
    const response = buildAnalysisResponse('with_photo', {
      bodyInsight: photoAnalysis.bodyInsight,
      bodyAnalysis: photoAnalysis.bodyAnalysis,
      mealPlan: formatMealPlan(mealPlan.mealOptions),
      exercisePlan: formatExercisePlan(workoutPlan.weeklyPlan)
    });
    
    res.json(response);
    console.log('✅ Done\n');
    
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json(buildErrorResponse('Analysis failed', error.message));
  }
}

module.exports = { handlePhotoAnalysis };