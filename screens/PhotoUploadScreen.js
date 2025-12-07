// screens/PhotoUploadScreen.js 
import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';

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

// IMAGE COMPRESSION FUNCTION 
const compressImage = async (uri) => {
  try {
    console.log('📸 Compressing image...');
    const startTime = Date.now();
    
    // Get original size
    const response = await fetch(uri);
    const blob = await response.blob();
    const originalSize = blob.size;
    
    // Compress with FAST settings
    const manipulatedImage = await ImageManipulator.manipulateAsync(
      uri,
      [
        { resize: { width: 1024 } }, // Max width 1024px
      ],
      {
        compress: 0.5, // 
        format: ImageManipulator.SaveFormat.JPEG,
      }
    );
    
    // Get compressed size
    const compressedResponse = await fetch(manipulatedImage.uri);
    const compressedBlob = await compressedResponse.blob();
    const compressedSize = compressedBlob.size;
    
    const elapsed = Date.now() - startTime;
    const reduction = ((1 - compressedSize / originalSize) * 100).toFixed(1);
    
    console.log(`✅ Compressed in ${elapsed}ms`);
    console.log(`📊 ${(originalSize / 1024 / 1024).toFixed(2)} MB → ${(compressedSize / 1024 / 1024).toFixed(2)} MB (${reduction}% reduction)`);
    
    return manipulatedImage.uri;
  } catch (error) {
    console.error('❌ Compression error:', error);
    return uri; // Fallback to original
  }
};

const PhotoUploadScreen = ({ navigation }) => {
  const [frontPhoto, setFrontPhoto] = useState(null);
  const [sidePhoto, setSidePhoto] = useState(null);
  const [isCompressing, setIsCompressing] = useState(false);

  const showImagePicker = (type) => {
    Alert.alert(
      `Pilih Foto ${type === 'front' ? 'Depan' : 'Samping'}`,
      'Pilih sumber foto',
      [
        { text: 'Kamera', onPress: () => takePhoto(type) },
        { text: 'Galeri', onPress: () => pickImage(type) },
        { text: 'Batal', style: 'cancel' }
      ]
    );
  };

  const pickImage = async (type) => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Izin Diperlukan', 'Aplikasi memerlukan izin akses galeri');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setIsCompressing(true);
        
        // 🔄 AUTO COMPRESS
        const compressedUri = await compressImage(result.assets[0].uri);
        
        if (type === 'front') {
          setFrontPhoto(compressedUri);
        } else {
          setSidePhoto(compressedUri);
        }
        
        setIsCompressing(false);
        
        Alert.alert(
          '✅ Foto Berhasil!',
          `Foto ${type === 'front' ? 'depan' : 'samping'} telah dioptimasi`
        );
      }
    } catch (error) {
      setIsCompressing(false);
      Alert.alert('Error', 'Gagal mengambil foto dari galeri');
    }
  };

  const takePhoto = async (type) => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Izin Diperlukan', 'Aplikasi memerlukan izin akses kamera');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setIsCompressing(true);
        
        // 🔄 AUTO COMPRESS
        const compressedUri = await compressImage(result.assets[0].uri);
        
        if (type === 'front') {
          setFrontPhoto(compressedUri);
        } else {
          setSidePhoto(compressedUri);
        }
        
        setIsCompressing(false);
        
        Alert.alert(
          '✅ Foto Berhasil!',
          `Foto ${type === 'front' ? 'depan' : 'samping'} telah dioptimasi`
        );
      }
    } catch (error) {
      setIsCompressing(false);
      Alert.alert('Error', 'Gagal mengambil foto dari kamera');
    }
  };

  const handleNext = () => {
    if (!frontPhoto || !sidePhoto) {
      Alert.alert('Foto Belum Lengkap', 'Upload kedua foto terlebih dahulu');
      return;
    }
    
    navigation.navigate('DataInput', {
      analysisType: 'photo', 
      photos: { front: frontPhoto, side: sidePhoto }
    });
  };

  const removePhoto = (type) => {
    if (type === 'front') {
      setFrontPhoto(null);
    } else {
      setSidePhoto(null);
    }
  };

  const PhotoCard = ({ title, photo, type }) => (
    <View style={styles.photoCard}>
      <Text style={styles.photoTitle}>{title}</Text>
      
      {photo ? (
        <View>
          <Image source={{ uri: photo }} style={styles.photoPreview} />
          <View style={styles.photoActions}>
            <TouchableOpacity 
              style={styles.changeButton}
              onPress={() => showImagePicker(type)}
              disabled={isCompressing}
            >
              <Text style={styles.changeButtonText}>
                {isCompressing ? '⏳ Processing...' : 'Ganti'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.removeButton}
              onPress={() => removePhoto(type)}
              disabled={isCompressing}
            >
              <Text style={styles.removeButtonText}>Hapus</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity 
          style={styles.uploadPlaceholder}
          onPress={() => showImagePicker(type)}
          disabled={isCompressing}
        >
          <Text style={styles.uploadIcon}>
            {isCompressing ? '⏳' : '📸'}
          </Text>
          <Text style={styles.uploadText}>
            {isCompressing ? 'Mengoptimasi foto...' : 'Tap untuk upload'}
          </Text>
          <Text style={styles.uploadHint}>
            {isCompressing ? 'Tunggu sebentar' : 'Kamera atau Galeri'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const progress = (frontPhoto ? 1 : 0) + (sidePhoto ? 1 : 0);

  return (
    <View style={styles.container}>
      {/* Header Info */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Upload Foto Tubuh</Text>
        <Text style={styles.headerSubtitle}>
          Upload 2 foto untuk analisis yang lebih akurat
        </Text>
        <Text style={styles.headerOptimized}>
          ⚡ Foto otomatis dioptimasi untuk upload cepat
        </Text>
      </View>

      {/* Progress */}
      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressText}>Progress</Text>
          <Text style={styles.progressCount}>{progress}/2</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress * 50}%` }]} />
        </View>
      </View>

      {/* Photos */}
      <View style={styles.content}>
        <PhotoCard title="📋 Foto Depan" photo={frontPhoto} type="front" />
        <PhotoCard title="📋 Foto Samping" photo={sidePhoto} type="side" />
      </View>

      {/* Success Card */}
      {frontPhoto && sidePhoto && !isCompressing && (
        <View style={styles.successCard}>
          <Text style={styles.successIcon}>✅</Text>
          <View style={styles.successText}>
            <Text style={styles.successTitle}>Foto Lengkap!</Text>
            <Text style={styles.successSubtitle}>
              Siap untuk analisis cepat
            </Text>
          </View>
        </View>
      )}

      {/* Next Button */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[
            styles.nextButton,
            ((!frontPhoto || !sidePhoto) || isCompressing) && styles.nextButtonDisabled
          ]}
          onPress={handleNext}
          disabled={!frontPhoto || !sidePhoto || isCompressing}
        >
          <Text style={styles.nextButtonText}>
            {isCompressing ? '⏳ Mengoptimasi foto...' :
             (!frontPhoto || !sidePhoto) ? 'Upload 2 Foto Dulu' : 
             'Lanjut ke Input Data'}
          </Text>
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
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  headerOptimized: {
    fontSize: 12,
    color: Colors.primary,
    fontStyle: 'italic',
  },
  progressContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  progressCount: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: 'bold',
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  photoCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  photoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 16,
  },
  photoPreview: {
    width: '100%',
    height: 250,
    borderRadius: 8,
    backgroundColor: Colors.surfaceLight,
    marginBottom: 12,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 12,
  },
  changeButton: {
    flex: 1,
    backgroundColor: Colors.surfaceLight,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  changeButtonText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  removeButton: {
    flex: 1,
    backgroundColor: Colors.surfaceLight,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#E22134',
    fontSize: 14,
    fontWeight: '600',
  },
  uploadPlaceholder: {
    height: 200,
    backgroundColor: Colors.surfaceLight,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  uploadText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  uploadHint: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  successCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: Colors.surface,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  successIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  successText: {
    flex: 1,
  },
  successTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 4,
  },
  successSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  footer: {
    padding: 20,
    paddingBottom: 30,
  },
  nextButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
  },
  nextButtonDisabled: {
    backgroundColor: Colors.surfaceLight,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.background,
  },
});

export default PhotoUploadScreen;