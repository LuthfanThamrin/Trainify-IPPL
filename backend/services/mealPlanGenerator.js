const { textModel } = require('../config/gemini');

function calculateCalories(userData) {
  const { age, height, weight, gender, activityLevel, goal } = userData;
  
  // Mifflin-St Jeor Equation
  let bmr;
  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }
  
  // Activity multipliers
  const multipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
  };
  
  let tdee = bmr * (multipliers[activityLevel] || 1.2);
  
  // Adjust for goal
  if (goal === 'lose') tdee -= 500;
  if (goal === 'gain') tdee += 500;
  if (goal === 'muscle') tdee += 300;
  
  return Math.round(tdee);
}

async function generateMealPlan(userData, calories = null) {
  try {
    if (!calories) {
      calories = calculateCalories(userData);
    }
    
    const { goal, gender } = userData;
    
    // Protein target berdasarkan goal
    let proteinTarget;
    if (goal === 'muscle' || goal === 'gain') {
      proteinTarget = 'tinggi (35-45g per meal)';
    } else if (goal === 'lose') {
      proteinTarget = 'sedang-tinggi (25-35g per meal)';
    } else {
      proteinTarget = 'sedang (20-30g per meal)';
    }

    console.log('🍽️ Generating meal plan with Gemini...');
    console.log(`Target: ${calories} kalori/hari, protein: ${proteinTarget}`);

    // PROMPT TANPA CONTOH SPESIFIK - BIAR BERVARIASI!
    const prompt = `Buat 3 variasi meal plan BERBEDA untuk goal: ${goal}

Target: ${calories} kalori per hari
User: ${gender === 'male' ? 'laki-laki' : 'perempuan'}
Protein: ${proteinTarget}

REQUIREMENTS:
- 3 variasi yang BERBEDA makanannya
- Setiap variasi: 3 meals (Sarapan, Makan Siang, Makan Malam)
- Makanan Indonesia yang mudah didapat
- Praktis dan enak
- Sesuaikan dengan goal user

Return JSON only (no markdown, isi dengan makanan BERBEDA tiap variasi):
{
  "mealOptions": [
    {
      "variant": "Variasi 1",
      "meals": [
        {"time": "Sarapan", "food": "", "protein": "", "calories": 0},
        {"time": "Makan Siang", "food": "", "protein": "", "calories": 0},
        {"time": "Makan Malam", "food": "", "protein": "", "calories": 0}
      ]
    },
    {
      "variant": "Variasi 2",
      "meals": [
        {"time": "Sarapan", "food": "", "protein": "", "calories": 0},
        {"time": "Makan Siang", "food": "", "protein": "", "calories": 0},
        {"time": "Makan Malam", "food": "", "protein": "", "calories": 0}
      ]
    },
    {
      "variant": "Variasi 3",
      "meals": [
        {"time": "Sarapan", "food": "", "protein": "", "calories": 0},
        {"time": "Makan Siang", "food": "", "protein": "", "calories": 0},
        {"time": "Makan Malam", "food": "", "protein": "", "calories": 0}
      ]
    }
  ]
}

CRITICAL: 
- Tiap variasi HARUS makanan yang BERBEDA (jangan copy-paste!)
- Jangan gunakan contoh hardcoded, isi berdasarkan goal user!
- Total kalori per variasi harus mendekati ${calories} kalori`;

    const result = await textModel.generateContent(prompt);
    const response = result.response.text();
    
    console.log('✅ Meal plan generated');
    
    // Extract JSON
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    throw new Error('Failed to generate meal plan');
    
  } catch (error) {
    console.error('❌ Meal Plan Generator Error:', error);
    throw error;
  }
}

module.exports = { generateMealPlan, calculateCalories };