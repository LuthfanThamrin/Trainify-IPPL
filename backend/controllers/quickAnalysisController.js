// controllers/quickAnalysisController.js
const { generateWorkoutPlan } = require('../services/workoutGenerator');
const { generateMealPlan, calculateCalories } = require('../services/mealPlanGenerator');
const { formatMealPlan, formatExercisePlan, buildAnalysisResponse, buildErrorResponse } = require('../utils/helpers');

async function handleQuickAnalysis(req, res) {
  try {
    console.log('⚡ Quick analysis started');
    
    const userData = req.body.userData;
    const calories = calculateCalories(userData);
    
    const workoutPlan = await generateWorkoutPlan(userData);
    const mealPlan = await generateMealPlan(userData, calories);
    
    const response = buildAnalysisResponse('quick', {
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

module.exports = { handleQuickAnalysis };