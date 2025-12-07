// screens/HomeScreen.js - Final Clean
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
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
};

const HomeScreen = ({ navigation }) => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Yakin ingin keluar dari akun?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Selamat datang,</Text>
          <Text style={styles.userName}>{user?.name || 'User'}</Text>
        </View>
        
        {/* Logout Button (ganti settings) */}
        <TouchableOpacity 
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutIcon}>🚪</Text>
        </TouchableOpacity>
      </View>

      {/* Main CTA - Langsung ke PhotoUpload */}
      <TouchableOpacity 
        style={styles.primaryCTA}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('PhotoUpload')}
      >
        <View style={styles.ctaContent}>
          <View>
            <Text style={styles.ctaTitle}>Mulai Analisis</Text>
            <Text style={styles.ctaSubtitle}>Upload foto untuk analisis tubuh</Text>
          </View>
          <View style={styles.ctaIcon}>
            <Text style={styles.ctaIconText}>▶</Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Menu Grid - Hanya 2: Analisis Cepat & Riwayat */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Fitur</Text>
        
        <View style={styles.menuGrid}>
          <TouchableOpacity 
            style={styles.menuCard}
            activeOpacity={0.7}
            onPress={() => navigation.navigate('QuickAnalysis')}
          >
            <Text style={styles.menuIcon}>⚡</Text>
            <Text style={styles.menuTitle}>Analisis Cepat</Text>
            <Text style={styles.menuSubtitle}>Tanpa upload foto</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.menuCard}
            activeOpacity={0.7}
            onPress={() => navigation.navigate('History')}
          >
            <Text style={styles.menuIcon}>📊</Text>
            <Text style={styles.menuTitle}>Riwayat</Text>
            <Text style={styles.menuSubtitle}>Lihat hasil analisis</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* HAPUS "Riwayat Analisis" button - udah ada di grid! */}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  greeting: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
  },
  logoutButton: {
    width: 40,
    height: 40,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutIcon: {
    fontSize: 20,
  },
  primaryCTA: {
    marginHorizontal: 20,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 20,
    marginBottom: 32,
  },
  ctaContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ctaTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.background,
    marginBottom: 4,
  },
  ctaSubtitle: {
    fontSize: 14,
    color: Colors.background,
    opacity: 0.8,
  },
  ctaIcon: {
    width: 48,
    height: 48,
    backgroundColor: Colors.background,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaIconText: {
    fontSize: 20,
    color: Colors.primary,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
  },
  menuGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  menuCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 20,
  },
  menuIcon: {
    fontSize: 32,
    marginBottom: 12,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  menuSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});

export default HomeScreen;