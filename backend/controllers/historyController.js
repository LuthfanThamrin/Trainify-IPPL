const { AnalysisHistory } = require('../models');

// Save analysis result to history
async function saveAnalysis(req, res) {
  try {
    const userId = req.userId; 
    let { 
      analysisType,  
      userData, 
      mealPlan, 
      exercisePlan, 
      bodyInsight, 
      bodyAnalysis,
      hasPhotos 
    } = req.body;

    console.log('💾 Saving analysis for user:', userId);
    console.log('📊 Request data:', { analysisType, hasPhotos });

    // Auto-detect analysisType if not provided
    if (!analysisType) {
      analysisType = hasPhotos ? 'photo' : 'quick';
      console.log('🔍 Auto-detected analysisType:', analysisType);
    }

    // Validate required fields
    if (!userData || !mealPlan || !exercisePlan) {
      return res.status(400).json({ 
        success: false,
        error: 'userData, mealPlan, dan exercisePlan harus diisi' 
      });
    }

    // Validate analysisType
    if (!['quick', 'photo'].includes(analysisType)) {
      return res.status(400).json({ 
        success: false,
        error: 'analysisType harus "quick" atau "photo"' 
      });
    }

    // Create history record
    const history = await AnalysisHistory.create({
      userId,
      analysisType,
      user_data: userData,
      meal_plan: mealPlan,
      exercise_plan: exercisePlan,
      body_insight: bodyInsight || null,
      body_analysis: bodyAnalysis || null,
      has_photos: hasPhotos || false,
      created_at: new Date(),
    });

    console.log('✅ Analysis saved successfully, ID:', history.id);

    res.json({
      success: true,
      message: 'Hasil analisis berhasil disimpan ke history',
      id: history.id,
    });

  } catch (error) {
    console.error('❌ Save analysis error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Gagal menyimpan analisis',
      message: error.message 
    });
  }
}

// Get all history for user
async function getUserHistory(req, res) {
  try {
    const userId = req.userId;

    console.log('📋 Getting history for user:', userId);

    const history = await AnalysisHistory.findAll({
      where: { userId },
      order: [['created_at', 'DESC']],
      limit: 50
    });

    console.log(`✅ Found ${history.length} history records`);
    
    res.json({
      success: true,
      count: history.length,
      history: history
    });
    
  } catch (error) {
    console.error('❌ Get history error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Gagal mengambil riwayat',
      message: error.message 
    });
  }
}

// Get single history by ID
async function getHistoryById(req, res) {
  try {
    const { id } = req.params;
    const userId = req.userId;

    console.log('🔍 Getting history ID:', id, 'for user:', userId);

    const history = await AnalysisHistory.findOne({
      where: { 
        id,
        userId
      }
    });
    
    if (!history) {
      return res.status(404).json({ 
        success: false,
        error: 'Riwayat tidak ditemukan' 
      });
    }

    console.log('✅ History found');
    
    res.json({
      success: true,
      history
    });
    
  } catch (error) {
    console.error('❌ Get history by ID error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Gagal mengambil riwayat',
      message: error.message 
    });
  }
}

// Delete history
async function deleteHistory(req, res) {
  try {
    const { id } = req.params;
    const userId = req.userId;

    console.log('🗑️ Deleting history ID:', id, 'for user:', userId);

    const history = await AnalysisHistory.findOne({
      where: { 
        id,
        userId
      }
    });
    
    if (!history) {
      return res.status(404).json({ 
        success: false,
        error: 'Riwayat tidak ditemukan' 
      });
    }
    
    await history.destroy();

    console.log('✅ History deleted successfully');
    
    res.json({
      success: true,
      message: 'Riwayat berhasil dihapus'
    });
    
  } catch (error) {
    console.error('❌ Delete history error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Gagal menghapus riwayat',
      message: error.message 
    });
  }
}

module.exports = { 
  saveAnalysis,
  getUserHistory, 
  getHistoryById, 
  deleteHistory
};