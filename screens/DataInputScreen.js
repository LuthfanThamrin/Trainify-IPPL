// screens/DataInputScreen.js - Final Revised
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
  background: '#121212',
  surface: '#181818',
  surfaceLight: '#282828',
  text: '#FFFFFF',
  textSecondary: '#B3B3B3',
  textTertiary: '#6A6A6A',
  border: '#282828',
};

const DataInputScreen = ({ navigation, route }) => {
  const [data, setData] = useState({
    gender: 'male',
    goal: 'maintain',
    age: '',
    height: '',
    weight: '',
  });

  const updateData = (key, value) => {
    setData(prev => ({ ...prev, [key]: value }));
  };

  const handleAnalyze = () => {
    // Validasi wajib: gender dan goal sudah ada default value
    
    navigation.navigate('Result', {
      photos: route.params?.photos,
      userData: data,
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Input Data Diri</Text>
          <Text style={styles.subtitle}>
            Data untuk perhitungan analisis tubuh
          </Text>
        </View>

        {/* Required Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Data Wajib</Text>
            <View style={styles.requiredBadge}>
              <Text style={styles.requiredText}>Required</Text>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Jenis Kelamin</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={data.gender}
                onValueChange={(value) => updateData('gender', value)}
                style={styles.picker}
                dropdownIconColor={Colors.textSecondary}
              >
                <Picker.Item label="👨 Laki-laki" value="male" />
                <Picker.Item label="👩 Perempuan" value="female" />
              </Picker>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Target</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={data.goal}
                onValueChange={(value) => updateData('goal', value)}
                style={styles.picker}
                dropdownIconColor={Colors.textSecondary}
              >
                <Picker.Item label="📉 Menurunkan Berat" value="lose" />
                <Picker.Item label="⚖️ Mempertahankan" value="maintain" />
                <Picker.Item label="📈 Menambah Berat" value="gain" />
                <Picker.Item label="💪 Membentuk Otot" value="muscle" />
              </Picker>
            </View>
          </View>
        </View>

        {/* Optional Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Opsional</Text>
          <Text style={styles.sectionSubtitle}>
            Data tambahan untuk hasil yang lebih akurat
          </Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Umur (tahun)</Text>
            <TextInput
              style={styles.input}
              placeholder="25"
              placeholderTextColor={Colors.textTertiary}
              value={data.age}
              onChangeText={(value) => updateData('age', value)}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Text style={styles.label}>Tinggi (cm)</Text>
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
              <Text style={styles.label}>Berat (kg)</Text>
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
      </ScrollView>

      {/* Footer Button */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.analyzeButton}
          onPress={handleAnalyze}
          activeOpacity={0.8}
        >
          <Text style={styles.analyzeButtonText}>Analisis Sekarang</Text>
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
  content: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  section: {
    padding: 20,
    paddingTop: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  requiredBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  requiredText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: Colors.background,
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
  footer: {
    padding: 20,
    paddingBottom: 30,
  },
  analyzeButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
  },
  analyzeButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.background,
  },
});

export default DataInputScreen;