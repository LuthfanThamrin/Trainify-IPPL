import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const Colors = {
  primary: '#1DB954',
  background: '#121212',
  surface: '#181818',
  surfaceLight: '#282828',
  text: '#FFFFFF',
  textSecondary: '#B3B3B3',
  textTertiary: '#6A6A6A',
  border: '#282828',
  error: '#E22134',
  warning: '#FFA500',
};

const ResultScreen = ({ navigation, route }) => {
  const { userData, photos, analysisResult: preloadedResult } = route.params;
  const { token, API_BASE } = useAuth();
  
  const [analysisResult, setAnalysisResult] = useState(preloadedResult || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!preloadedResult) {
      fetchAnalysisResult();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchAnalysisResult = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (route.params?.preloadedResult) {
        console.log('📦 Using preloaded result from history');
        setAnalysisResult(route.params.preloadedResult);
        setLoading(false);
        return;
      }
      
      if (photos?.front && photos?.side) {
        // PHOTO ANALYSIS
        console.log('📸 Uploading photos...');
        
        const formData = new FormData();
        
        formData.append('userData', JSON.stringify({
          gender: userData.gender,
          goal: userData.goal,
          ...(userData.age && { age: parseInt(userData.age) }),
          ...(userData.height && { height: parseInt(userData.height) }),
          ...(userData.weight && { weight: parseInt(userData.weight) }),
        }));
        
        formData.append('frontPhoto', {
          uri: photos.front,
          type: 'image/jpeg',
          name: 'front.jpg',
        });
        
        formData.append('sidePhoto', {
          uri: photos.side,
          type: 'image/jpeg',
          name: 'side.jpg',
        });
        
        console.log('📤 Sending to:', `${API_BASE}/api/photo/analyze`);
        
        const response = await fetch(`${API_BASE}/api/photo/analyze`, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`,
            'Bypass-Tunnel-Reminder': 'true',
          },
        });
        
        const result = await response.json();
        console.log('📥 Response:', result);
        
        if (!response.ok) {
          throw new Error(result.message || result.error || 'Gagal menganalisis foto');
        }
        
        setAnalysisResult(result);
        console.log('✅ Photo analysis complete!');
        
      } else {
        // QUICK ANALYSIS
        console.log('⚡ Quick analysis...');
        console.log('📤 Sending to:', `${API_BASE}/api/quick/analyze`);
        
        const response = await fetch(`${API_BASE}/api/quick/analyze`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`,
            'Bypass-Tunnel-Reminder': 'true',
          },
          body: JSON.stringify({ 
            userData: {
              age: parseInt(userData.age),
              height: parseInt(userData.height),
              weight: parseInt(userData.weight),
              gender: userData.gender,
              activityLevel: userData.activityLevel,
              goal: userData.goal,
            }
          }),
        });
        
        const result = await response.json();
        console.log('📥 Response:', result);
        
        if (!response.ok) {
          throw new Error(result.message || result.error || 'Gagal menganalisis data');
        }
        
        setAnalysisResult(result);
        console.log('✅ Quick analysis complete!');
      }
      
      setLoading(false);
      
    } catch (err) {
      console.error('❌ Error:', err);
      setError(err.message);
      setLoading(false);
      
      Alert.alert(
        'Gagal Menganalisis',
        err.message,
        [
          { text: 'Retry', onPress: fetchAnalysisResult },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
    }
  };

  const handleSaveResult = async () => {
    try {
      console.log('💾 Saving to history...');
      
      // Determine analysis type
      const analysisType = photos?.front ? 'photo' : 'quick';
      
      console.log('📋 Data to save:', {
        analysisType,
        hasPhotos: !!photos?.front,
        userData,
      });
      
      const response = await fetch(`${API_BASE}/api/history`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Bypass-Tunnel-Reminder': 'true',
        },
        body: JSON.stringify({
          analysisType: analysisType,
          userData,
          mealPlan: analysisResult.mealPlan,
          exercisePlan: analysisResult.exercisePlan,
          bodyInsight: analysisResult.bodyInsight || null,
          bodyAnalysis: analysisResult.bodyAnalysis || null,
          hasPhotos: photos?.front ? true : false,
        }),
      });
      
      const result = await response.json();
      console.log('📥 Save response:', result);
      
      if (response.ok) {
        Alert.alert('✅ Berhasil', 'Hasil telah disimpan ke history!');
      } else {
        Alert.alert('❌ Error', result.error || 'Gagal menyimpan');
      }
    } catch (error) {
      console.error('❌ Error:', error);
      Alert.alert('❌ Error', 'Network error: ' + error.message);
    }
  };

  const handleNewAnalysis = () => {
    navigation.navigate('Home');
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Menganalisis data Anda...</Text>
        <Text style={styles.loadingSubtext}>
          {photos?.front && photos?.side 
            ? 'AI sedang menganalisis foto tubuh Anda...' 
            : 'Membuat program personal untuk Anda...'}
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorText}>Gagal Menganalisis</Text>
        <Text style={styles.errorSubtext}>{error}</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={fetchAnalysisResult}
        >
          <Text style={styles.retryButtonText}>Coba Lagi</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Kembali</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!analysisResult) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorIcon}>📋</Text>
        <Text style={styles.errorText}>Tidak ada hasil</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.successHeader}>
          <View style={styles.successIcon}>
            <Text style={styles.successIconText}>✓</Text>
          </View>
          <Text style={styles.successTitle}>Analisis Selesai!</Text>
          <Text style={styles.successSubtitle}>
            {analysisResult.message || 'Berikut hasil analisis untuk Anda'}
          </Text>
        </View>

        {analysisResult.bodyInsight && (
          <View style={styles.insightCard}>
            <Text style={styles.insightIcon}>💡</Text>
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>Insight Tubuh Anda</Text>
              <Text style={styles.insightText}>{analysisResult.bodyInsight}</Text>
            </View>
          </View>
        )}

        {analysisResult.mealPlan && analysisResult.mealPlan.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🍽️ Saran Meal Plan</Text>
            <Text style={styles.sectionSubtitle}>
              Pilih salah satu variasi yang cocok untuk Anda
            </Text>
            
            {analysisResult.mealPlan.map((option, index) => (
              <View key={index} style={styles.variantCard}>
                <Text style={styles.variantTitle}>{option.variant}</Text>
                
                {option.meals && option.meals.map((meal, idx) => (
                  <View key={idx} style={styles.mealRow}>
                    <View style={styles.mealTimeContainer}>
                      <Text style={styles.mealTimeText}>{meal.time}</Text>
                    </View>
                    
                    <View style={styles.mealDetails}>
                      <Text style={styles.mealFood}>{meal.food}</Text>
                      <View style={styles.mealStats}>
                        <View style={styles.statBadge}>
                          <Text style={styles.statLabel}>Protein</Text>
                          <Text style={styles.statValue}>{meal.protein}</Text>
                        </View>
                        <View style={styles.statBadge}>
                          <Text style={styles.statLabel}>Kalori</Text>
                          <Text style={styles.statValue}>{meal.calories} kal</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {analysisResult.exercisePlan && analysisResult.exercisePlan.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏋️ Program Latihan</Text>
            <Text style={styles.sectionSubtitle}>
              Program latihan 7 hari untuk mencapai tujuan Anda
            </Text>
            
            {analysisResult.exercisePlan.map((day, index) => (
              <View key={index} style={styles.exerciseCard}>
                <Text style={styles.dayTitle}>{day.day}</Text>
                
                {day.exercises && day.exercises.length > 0 ? (
                  day.exercises.map((exercise, idx) => (
                    <View key={idx} style={styles.exerciseItem}>
                      <Text style={styles.exerciseName}>{exercise.name}</Text>
                      {(exercise.sets || exercise.reps || exercise.duration) && (
                        <View style={styles.exerciseDetails}>
                          {exercise.sets && (
                            <View style={styles.detailBadge}>
                              <Text style={styles.detailLabel}>Sets</Text>
                              <Text style={styles.detailValue}>{exercise.sets}</Text>
                            </View>
                          )}
                          {exercise.reps && (
                            <View style={styles.detailBadge}>
                              <Text style={styles.detailLabel}>Reps</Text>
                              <Text style={styles.detailValue}>{exercise.reps}</Text>
                            </View>
                          )}
                          {exercise.duration && (
                            <View style={styles.detailBadge}>
                              <Text style={styles.detailLabel}>Durasi</Text>
                              <Text style={styles.detailValue}>{exercise.duration}</Text>
                            </View>
                          )}
                          {exercise.rest && (
                            <View style={styles.detailBadge}>
                              <Text style={styles.detailLabel}>Rest</Text>
                              <Text style={styles.detailValue}>{exercise.rest}</Text>
                            </View>
                          )}
                        </View>
                      )}
                    </View>
                  ))
                ) : (
                  <View style={styles.restDayCard}>
                    <Text style={styles.restDayIcon}>😴</Text>
                    <Text style={styles.restDayText}>Hari Istirahat</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Data Anda</Text>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Gender</Text>
              <Text style={styles.summaryValue}>
                {userData.gender === 'male' ? '👨 Laki-laki' : '👩 Perempuan'}
              </Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Target</Text>
              <Text style={styles.summaryValue}>
                {userData.goal === 'lose' ? '📉 Turun BB' :
                userData.goal === 'maintain' ? '⚖️ Maintain' :
                userData.goal === 'gain' ? '📈 Naik BB' : '💪 Bentuk Otot'}
              </Text>
            </View>
            {userData.age && (
              <>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Umur</Text>
                  <Text style={styles.summaryValue}>{userData.age} tahun</Text>
                </View>
              </>
            )}
            {userData.height && (
              <>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Tinggi</Text>
                  <Text style={styles.summaryValue}>{userData.height} cm</Text>
                </View>
              </>
            )}
            {userData.weight && (
              <>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Berat</Text>
                  <Text style={styles.summaryValue}>{userData.weight} kg</Text>
                </View>
              </>
            )}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.saveButton}
          onPress={handleSaveResult}
          activeOpacity={0.8}
        >
          <Text style={styles.saveButtonText}>Simpan Hasil</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.newAnalysisButton}
          onPress={handleNewAnalysis}
          activeOpacity={0.8}
        >
          <Text style={styles.newAnalysisButtonText}>Analisis Baru</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 20,
  },
  loadingSubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  errorText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 10,
  },
  errorSubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 30,
  },
  retryButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 24,
    marginBottom: 12,
  },
  retryButtonText: {
    color: Colors.background,
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  backButtonText: {
    color: Colors.textSecondary,
    fontSize: 16,
  },
  content: {
    flex: 1,
  },
  successHeader: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  successIconText: {
    fontSize: 32,
    color: Colors.background,
    fontWeight: 'bold',
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  insightCard: {
    marginHorizontal: 20,
    marginBottom: 24,
    backgroundColor: Colors.surface,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  insightIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 8,
  },
  insightText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  variantCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  variantTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 16,
  },
  mealRow: {
    flexDirection: 'row',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  mealTimeContainer: {
    width: 100,
    paddingTop: 2,
  },
  mealTimeText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  mealDetails: {
    flex: 1,
  },
  mealFood: {
    fontSize: 15,
    color: Colors.text,
    marginBottom: 8,
    lineHeight: 22,
  },
  mealStats: {
    flexDirection: 'row',
    gap: 8,
  },
  statBadge: {
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textTertiary,
  },
  statValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.text,
  },
  exerciseCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  dayTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 12,
  },
  exerciseItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  exerciseName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  exerciseDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  detailBadge: {
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailLabel: {
    fontSize: 11,
    color: Colors.textTertiary,
  },
  detailValue: {
    fontSize: 12,
    color: Colors.text,
    fontWeight: '600',
  },
  restDayCard: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  restDayIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  restDayText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  footer: {
    padding: 20,
    paddingBottom: 30,
    gap: 12,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.background,
  },
  newAnalysisButton: {
    backgroundColor: 'transparent',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
  },
  newAnalysisButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
  },
});

export default ResultScreen;