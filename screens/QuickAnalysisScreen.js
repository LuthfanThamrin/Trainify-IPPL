import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';

const Colors = {
  primary: '#1DB954',
  primaryDark: '#1AA34A',
  background: '#121212',
  surface: '#181818',
  surfaceLight: '#282828',
  text: '#FFFFFF',
  textSecondary: '#B3B3B3',
  textTertiary: '#6A6A6A',
  border: '#282828',
};

const QuickAnalysisScreen = ({ navigation }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const totalSteps = 3;

  // DEFAULT VALUES KOSONG (user harus pilih sendiri)
  const [data, setData] = useState({
    age: '',
    height: '',
    weight: '',
    gender: '', // KOSONG, user pilih dulu
    activityLevel: '', // KOSONG, user pilih dulu
    goal: '', // KOSONG, user pilih dulu
  });

  const updateData = (key, value) => {
    setData(prev => ({ ...prev, [key]: value }));
  };

  const validateStep = () => {
    if (currentStep === 1) {
      if (!data.gender || !data.age || !data.height || !data.weight) {
        Alert.alert('Data Belum Lengkap', 'Mohon isi semua field');
        return false;
      }
    }
    if (currentStep === 2) {
      if (!data.activityLevel) {
        Alert.alert('Data Belum Lengkap', 'Mohon pilih tingkat aktivitas');
        return false;
      }
    }
    if (currentStep === 3) {
      if (!data.goal) {
        Alert.alert('Data Belum Lengkap', 'Mohon pilih tujuan');
        return false;
      }
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep()) {
      if (currentStep < totalSteps) {
        setCurrentStep(currentStep + 1);
      } else {
        handleAnalyze();
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleAnalyze = () => {
    navigation.navigate('Result', {
      analysisType: 'quick', // ← TAMBAH INI
      userData: data,
      isQuickAnalysis: true,
    });
  };

  const renderWelcome = () => (
    <View style={styles.welcomeContainer}>
      <Text style={styles.welcomeTitle}>👋 Selamat Datang!</Text>
      <Text style={styles.welcomeSubtitle}>
        Mari mulai analisis kesehatan tubuh Anda
      </Text>
      
      <View style={styles.infoCard}>
        <Text style={styles.infoIcon}>ℹ️</Text>
        <Text style={styles.infoText}>
          Kami akan membantu membuat program meal plan dan latihan personal untuk Anda
        </Text>
      </View>

      <View style={styles.requiredInfoCard}>
        <Text style={styles.requiredTitle}>Data yang Diperlukan:</Text>
        <Text style={styles.requiredItem}>✓ Jenis Kelamin</Text>
        <Text style={styles.requiredItem}>✓ Umur, Tinggi, Berat</Text>
        <Text style={styles.requiredItem}>✓ Tingkat Aktivitas</Text>
        <Text style={styles.requiredItem}>✓ Target Fitness</Text>
      </View>

      <TouchableOpacity 
        style={styles.startButton}
        onPress={() => setCurrentStep(1)}
      >
        <Text style={styles.startButtonText}>Mulai Analisis →</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Data Dasar</Text>
      <Text style={styles.stepSubtitle}>Informasi dasar tubuh Anda</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Jenis Kelamin *</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={data.gender}
            onValueChange={(value) => updateData('gender', value)}
            style={styles.picker}
            dropdownIconColor={Colors.textSecondary}
          >
            <Picker.Item label="-- Pilih Gender --" value="" />
            <Picker.Item label="👨 Laki-laki" value="male" />
            <Picker.Item label="👩 Perempuan" value="female" />
          </Picker>
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Umur (tahun) *</Text>
        <TextInput
          style={styles.input}
          placeholder="Contoh: 25"
          placeholderTextColor={Colors.textTertiary}
          value={data.age}
          onChangeText={(value) => updateData('age', value)}
          keyboardType="numeric"
        />
      </View>

      <View style={styles.row}>
        <View style={styles.halfInput}>
          <Text style={styles.label}>Tinggi (cm) *</Text>
          <TextInput
            style={styles.input}
            placeholder="170"
            placeholderTextColor={Colors.textTertiary}
            value={data.height}
            onChangeText={(value) => updateData('height', value)}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.halfInput}>
          <Text style={styles.label}>Berat (kg) *</Text>
          <TextInput
            style={styles.input}
            placeholder="65"
            placeholderTextColor={Colors.textTertiary}
            value={data.weight}
            onChangeText={(value) => updateData('weight', value)}
            keyboardType="numeric"
          />
        </View>
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Gaya Hidup</Text>
      <Text style={styles.stepSubtitle}>Seberapa aktif Anda?</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Tingkat Aktivitas *</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={data.activityLevel}
            onValueChange={(value) => updateData('activityLevel', value)}
            style={styles.picker}
            dropdownIconColor={Colors.textSecondary}
          >
            <Picker.Item label="-- Pilih Aktivitas --" value="" />
            <Picker.Item label="Tidak Aktif (duduk saja)" value="sedentary" />
            <Picker.Item label="Ringan (1-3x/minggu)" value="light" />
            <Picker.Item label="Sedang (3-5x/minggu)" value="moderate" />
            <Picker.Item label="Aktif (6-7x/minggu)" value="active" />
            <Picker.Item label="Sangat Aktif (2x/hari)" value="very_active" />
          </Picker>
        </View>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoIcon}>💡</Text>
        <Text style={styles.infoText}>
          Tingkat aktivitas mempengaruhi kebutuhan kalori harian Anda
        </Text>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Tujuan</Text>
      <Text style={styles.stepSubtitle}>Apa target Anda?</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Tujuan Utama *</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={data.goal}
            onValueChange={(value) => updateData('goal', value)}
            style={styles.picker}
            dropdownIconColor={Colors.textSecondary}
          >
            <Picker.Item label="-- Pilih Tujuan --" value="" />
            <Picker.Item label="📉 Menurunkan Berat Badan" value="lose" />
            <Picker.Item label="⚖️ Mempertahankan Berat" value="maintain" />
            <Picker.Item label="📈 Menambah Berat Badan" value="gain" />
            <Picker.Item label="💪 Membentuk Otot" value="muscle" />
          </Picker>
        </View>
      </View>

      {data.gender && data.age && data.height && data.weight && data.activityLevel && (
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Ringkasan</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Gender</Text>
            <Text style={styles.summaryValue}>
              {data.gender === 'male' ? '👨 Laki-laki' : '👩 Perempuan'}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Data</Text>
            <Text style={styles.summaryValue}>
              {data.age} thn, {data.height} cm, {data.weight} kg
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Aktivitas</Text>
            <Text style={styles.summaryValue}>
              {data.activityLevel === 'sedentary' ? 'Tidak Aktif' :
               data.activityLevel === 'light' ? 'Ringan' :
               data.activityLevel === 'moderate' ? 'Sedang' :
               data.activityLevel === 'active' ? 'Aktif' : 'Sangat Aktif'}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tujuan</Text>
            <Text style={styles.summaryValue}>
              {data.goal === 'lose' ? '📉 Turun BB' :
               data.goal === 'maintain' ? '⚖️ Maintain' :
               data.goal === 'gain' ? '📈 Naik BB' : '💪 Bentuk Otot'}
            </Text>
          </View>
        </View>
      )}
    </View>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      default: return renderStep1();
    }
  };

  return (
    <View style={styles.container}>
      {currentStep === 0 ? (
        renderWelcome()
      ) : (
        <>
          <View style={styles.header}>
            <View style={styles.progressInfo}>
              <Text style={styles.stepIndicator}>
                Langkah {currentStep} dari {totalSteps}
              </Text>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${(currentStep / totalSteps) * 100}%` }]} />
              </View>
            </View>
            
            <View style={styles.dotsContainer}>
              {[1, 2, 3].map(step => (
                <View
                  key={step}
                  style={[
                    styles.dot,
                    step <= currentStep && styles.dotActive
                  ]}
                />
              ))}
            </View>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {renderCurrentStep()}
          </ScrollView>

          <View style={styles.footer}>
            {currentStep > 1 && (
              <TouchableOpacity style={styles.backButton} onPress={prevStep}>
                <Text style={styles.backButtonText}>← Kembali</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity 
              style={[styles.nextButton, currentStep === 1 && styles.nextButtonFull]} 
              onPress={nextStep}
            >
              <Text style={styles.nextButtonText}>
                {currentStep === totalSteps ? 'Analisis Sekarang' : 'Lanjut →'}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
};

// Styles sama seperti sebelumnya...
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: 20,
    paddingBottom: 16,
  },
  progressInfo: {
    marginBottom: 16,
  },
  stepIndicator: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: Colors.surface,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.surface,
  },
  dotActive: {
    backgroundColor: Colors.primary,
    width: 24,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  stepContainer: {
    paddingBottom: 24,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  halfInput: {
    flex: 1,
  },
  pickerContainer: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  picker: {
    color: Colors.text,
    height: 56,
  },
  infoCard: {
    backgroundColor: Colors.surface,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 8,
  },
  infoIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 20,
    marginTop: 16,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    paddingBottom: 30,
    gap: 12,
  },
  backButton: {
    flex: 1,
    backgroundColor: Colors.surface,
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
  },
  nextButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
  },
  nextButtonFull: {
    flex: 1,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.background,
  },
  welcomeContainer: {
    flex: 1,
    padding: 20,
    backgroundColor: Colors.background,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  requiredInfoCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 20,
    marginTop: 24,
  },
  requiredTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
  },
  requiredItem: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
    lineHeight: 20,
  },
  startButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 32,
  },
  startButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.background,
  },
});

export default QuickAnalysisScreen;