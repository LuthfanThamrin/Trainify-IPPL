const { visionModel } = require('../config/gemini');

async function analyzePhotos(frontPhoto, sidePhoto, userData) {
  try {
    const { gender, goal } = userData;
    
    console.log('📸 Analyzing photos with Gemini Vision...');
    
    // PROMPT TANPA CONTOH - BIAR BERVARIASI!
    const prompt = `Analisis 2 foto tubuh ini (depan dan samping).

User: ${gender === 'male' ? 'laki-laki' : 'perempuan'}, goal: ${getGoalText(goal)}.

VALIDASI PENTING:
- Cek apakah foto menunjukkan tubuh manusia (bukan cuma wajah atau objek lain)
- Foto harus menunjukkan tubuh dari kepala sampai pinggang minimal
- Jika tidak valid, return error

JIKA FOTO VALID:
Berikan analisis objektif berdasarkan foto:
- Body type (ectomorph/mesomorph/endomorph)
- Estimasi body fat percentage (gunakan range, contoh: 18-22%)
- Kondisi postur tubuh
- Focus areas untuk latihan
- 1 insight singkat (max 2 kalimat) untuk goal user

Return JSON only (no markdown, NO examples, NO hardcoded values):
{
  "isValidBodyPhoto": true,
  "bodyAnalysis": {
    "bodyType": "",
    "estimatedBodyFat": "",
    "posture": "",
    "focusAreas": []
  },
  "bodyInsight": ""
}

JIKA FOTO TIDAK VALID:
{
  "isValidBodyPhoto": false,
  "error": "jelaskan kenapa foto tidak valid"
}

CRITICAL: Analisis OBJEKTIF berdasarkan foto yang diberikan, jangan gunakan nilai default atau contoh!`;

    // Convert photos to base64
    const frontPart = {
      inlineData: {
        data: frontPhoto.buffer.toString('base64'),
        mimeType: frontPhoto.mimetype
      }
    };
    
    const sidePart = {
      inlineData: {
        data: sidePhoto.buffer.toString('base64'),
        mimeType: sidePhoto.mimetype
      }
    };

    const result = await visionModel.generateContent([
      prompt,
      frontPart,
      sidePart
    ]);
    
    const response = result.response.text();
    console.log('✅ Gemini Vision analysis complete');
    
    // Extract JSON from response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse Gemini Vision response');
    }
    
    const analysis = JSON.parse(jsonMatch[0]);
    
    // Check if photo is valid
    if (analysis.isValidBodyPhoto === false) {
      return {
        error: analysis.error || 'Foto tidak valid. Harap upload foto tubuh yang jelas dari depan dan samping.'
      };
    }
    
    return analysis;
    
  } catch (error) {
    console.error('❌ Gemini Vision Error:', error);
    
    // Better error messages
    if (error.message.includes('429')) {
      throw new Error('Terlalu banyak request. Coba lagi dalam beberapa saat.');
    }
    
    if (error.message.includes('400')) {
      throw new Error('Format foto tidak didukung. Gunakan JPG atau PNG.');
    }
    
    throw new Error('Gagal menganalisis foto. Pastikan foto jelas dan menunjukkan tubuh dengan baik.');
  }
}

function getGoalText(goal) {
  const goals = {
    lose: 'menurunkan berat badan',
    maintain: 'mempertahankan berat badan',
    gain: 'menambah berat badan',
    muscle: 'membentuk otot'
  };
  return goals[goal] || goal;
}

module.exports = { analyzePhotos };