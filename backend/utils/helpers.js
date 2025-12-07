// utils/helpers.js - GABUNGAN formatters + jsonParser + geminiHelper + responseBuilder

const FITNESS_CONSTANTS = require('../config/constants');

// ========== FORMATTERS ==========
function formatMealPlan(mealOptions) {
  if (!mealOptions || !Array.isArray(mealOptions)) return [];
  return mealOptions.map(option => ({
    variant: option.variant || 'Variasi',
    meals: option.meals || []
  }));
}

function formatExercisePlan(weeklyPlan) {
  if (!weeklyPlan || !Array.isArray(weeklyPlan)) return [];
  return weeklyPlan.map(day => ({
    day: day.day || 'N/A',
    focus: day.focus || '',
    exercises: day.exercises || []
  }));
}

// ========== JSON PARSER ==========
function extractJSON(text) {
  try {
    let cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) throw new Error('No JSON found');
    
    const parsed = JSON.parse(jsonMatch[0]);
    if (typeof parsed !== 'object' || parsed === null) throw new Error('Invalid JSON');
    
    return parsed;
  } catch (error) {
    console.error('JSON parsing error:', error.message);
    throw new Error('Gagal parsing response dari AI');
  }
}

// ========== GEMINI HELPER ==========
async function callGeminiWithRetry(modelFunction, maxRetries = FITNESS_CONSTANTS.GEMINI.MAX_RETRIES) {
  let lastError;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`🤖 Gemini attempt ${attempt}/${maxRetries}`);
      return await modelFunction();
    } catch (error) {
      lastError = error;
      console.error(`❌ Attempt ${attempt} failed:`, error.message);
      
      if (error.message.includes('400') || error.message.includes('Invalid')) {
        throw new Error('Format request tidak valid');
      }
      
      if (error.message.includes('401') || error.message.includes('403')) {
        throw new Error('API key tidak valid');
      }
      
      if (attempt < maxRetries) {
        const waitTime = Math.pow(2, attempt) * 1000;
        console.log(`⏱️  Waiting ${waitTime/1000}s...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }
  
  throw new Error(`Gemini API gagal setelah ${maxRetries} percobaan`);
}

// ========== RESPONSE BUILDER ==========
function buildAnalysisResponse(type, data) {
  const base = {
    success: true,
    message: type === 'with_photo' 
      ? 'Program latihan dan meal plan berdasarkan foto Anda'
      : 'Program latihan dan meal plan Anda',
    analysisType: type,
    analyzedAt: new Date().toISOString()
  };
  
  if (data.bodyInsight) base.bodyInsight = data.bodyInsight;
  if (data.bodyAnalysis) base.bodyAnalysis = data.bodyAnalysis;
  
  base.mealPlan = data.mealPlan || [];
  base.exercisePlan = data.exercisePlan || [];
  
  return base;
}

function buildErrorResponse(error, message = null) {
  return {
    success: false,
    error: error,
    message: message || 'Terjadi kesalahan',
    timestamp: new Date().toISOString()
  };
}

module.exports = {
  formatMealPlan,
  formatExercisePlan,
  extractJSON,
  callGeminiWithRetry,
  buildAnalysisResponse,
  buildErrorResponse
};