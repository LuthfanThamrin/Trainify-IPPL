const { textModel } = require('../config/gemini');

async function generateWorkoutPlan(userData, analysisData = null) {
  try {
    let context = '';
    
    if (analysisData) {
      // From photo analysis
      context = `
Hasil analisis foto:
- Body type: ${analysisData.bodyType}
- Body fat: ${analysisData.estimatedBodyFat}
- Focus areas: ${analysisData.focusAreas?.join(', ')}`;
    } else {
      // From manual input
      const { activityLevel } = userData;
      context = `
Activity level: ${activityLevel}`;
    }

    const { goal, gender } = userData;

    console.log('🏋️ Generating workout plan with Gemini...');

    // PROMPT TANPA CONTOH HARDCODE - FOKUS KE GOAL!
    const prompt = `Buat workout plan 7 hari untuk goal: ${goal}

User: ${gender === 'male' ? 'laki-laki' : 'perempuan'}
${context}

REQUIREMENTS:
- 7 hari (Senin - Minggu)
- 3-5 exercises per hari
- Home workout dengan dumbbells (atau bodyweight)
- Sesuaikan intensity dengan goal (${goal})
- Include 1-2 rest days (Kamis dan/atau Minggu)

Return JSON only (no markdown, isi sesuai goal user):
{
  "weeklyPlan": [
    {
      "day": "Senin",
      "focus": "",
      "exercises": [
        {"name": "", "sets": "", "reps": "", "rest": ""}
      ]
    },
    {
      "day": "Selasa",
      "focus": "",
      "exercises": [
        {"name": "", "sets": "", "reps": "", "rest": ""}
      ]
    },
    {
      "day": "Rabu",
      "focus": "",
      "exercises": [
        {"name": "", "sets": "", "reps": "", "rest": ""}
      ]
    },
    {
      "day": "Kamis",
      "focus": "Rest Day atau Active Recovery",
      "exercises": []
    },
    {
      "day": "Jumat",
      "focus": "",
      "exercises": [
        {"name": "", "sets": "", "reps": "", "rest": ""}
      ]
    },
    {
      "day": "Sabtu",
      "focus": "",
      "exercises": [
        {"name": "", "sets": "", "reps": "", "rest": ""}
      ]
    },
    {
      "day": "Minggu",
      "focus": "Rest Day",
      "exercises": []
    }
  ]
}

CRITICAL:
- Exercises harus SPESIFIK (bukan generic "push-ups", tapi "Decline Push-ups", "Diamond Push-ups", dll)
- Sesuaikan sets/reps dengan goal:
  * lose weight: Higher reps (15-20), shorter rest (30-45s)
  * gain/muscle: Lower reps (8-12), longer rest (60-90s)
- Jangan copy-paste, buat program yang sesuai goal user!`;

    const result = await textModel.generateContent(prompt);
    const response = result.response.text();
    
    console.log('✅ Workout plan generated');
    
    // Extract JSON
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    throw new Error('Failed to generate workout plan');
    
  } catch (error) {
    console.error('❌ Workout Generator Error:', error);
    throw error;
  }
}

module.exports = { generateWorkoutPlan };