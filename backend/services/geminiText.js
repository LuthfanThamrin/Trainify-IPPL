const { textModel } = require('../config/gemini');

async function analyzeUserData(userData) {
  try {
    const { age, height, weight, gender, activityLevel, goal } = userData;
    
    // Calculate BMI di backend (gak perlu dari Gemini)
    const bmi = weight / ((height / 100) ** 2);
    const bmiCategory = getBMICategory(bmi);
    
    console.log('📊 Analyzing user data with Gemini Text...');
    
    // PROMPT PENDEK - CUMA MINTA INSIGHT
    const prompt = `User: ${gender === 'male' ? 'laki-laki' : 'perempuan'}, ${age} tahun, ${height}cm, ${weight}kg, goal: ${getGoalText(goal)}.

Berikan 1 insight singkat (maksimal 2 kalimat) tentang kondisi user dan tips untuk mencapai goal.

Return JSON only (no markdown):
{
  "insight": "your insight here"
}`;

    const result = await textModel.generateContent(prompt);
    const response = result.response.text();
    
    console.log('✅ Gemini Text analysis complete');
    
    // Extract JSON
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        bmi: bmi.toFixed(1),
        bmiCategory,
        insight: parsed.insight
      };
    }
    
    throw new Error('Failed to parse Gemini Text response');
    
  } catch (error) {
    console.error('❌ Gemini Text Error:', error);
    throw error;
  }
}

function getBMICategory(bmi) {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

function getGoalText(goal) {
  const goals = {
    lose: 'menurunkan berat badan',
    maintain: 'mempertahankan berat',
    gain: 'menambah berat badan',
    muscle: 'membentuk otot'
  };
  return goals[goal] || goal;
}

module.exports = { analyzeUserData };