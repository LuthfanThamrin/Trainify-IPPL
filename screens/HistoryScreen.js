import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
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
  error: '#E22134',
};

const HistoryScreen = ({ navigation }) => {
  const { token, API_BASE } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      console.log('📜 Fetching history...');
      
      const response = await fetch(`${API_BASE}/api/history`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json();
      console.log('📥 History response:', data);
      
      if (response.ok) {
        setHistory(data.history);
      } else {
        Alert.alert('Error', data.error || 'Gagal load history');
      }
    } catch (error) {
      console.error('❌ Error:', error);
      Alert.alert('Error', 'Network error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchHistory();
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Hapus History',
      'Yakin ingin menghapus history ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => deleteHistory(id),
        },
      ]
    );
  };

  const deleteHistory = async (id) => {
    try {
      console.log(`🗑️ Deleting history ${id}...`);
      
      const response = await fetch(`${API_BASE}/api/history/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        setHistory(history.filter(item => item.id !== id));
        Alert.alert('✅ Berhasil', 'History berhasil dihapus');
      } else {
        Alert.alert('❌ Error', 'Gagal menghapus history');
      }
    } catch (error) {
      console.error('❌ Error:', error);
      Alert.alert('❌ Error', 'Network error');
    }
  };

  const handleViewDetail = (item) => {
    console.log('👁️ Viewing history detail:', item.id);
    
    navigation.navigate('Result', {
      userData: item.user_data,
      photos: item.has_photos ? { front: true, side: true } : null,
      // Pass pre-loaded result (skip API call)
      preloadedResult: {
        mealPlan: item.meal_plan,
        exercisePlan: item.exercise_plan,
        bodyInsight: item.body_insight,
        bodyAnalysis: item.body_analysis,
        message: 'History dari ' + formatDate(item.created_at),
      },
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    };
    return date.toLocaleDateString('id-ID', options);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.historyCard}
      onPress={() => handleViewDetail(item)}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>
            {item.has_photos ? '📸' : '⚡'}
          </Text>
        </View>
        
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle}>
            {item.has_photos ? 'Photo Analysis' : 'Quick Analysis'}
          </Text>
          <Text style={styles.cardDate}>{formatDate(item.created_at)}</Text>
        </View>
        
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={styles.deleteIcon}>🗑️</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.cardDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Target:</Text>
          <Text style={styles.detailValue}>
            {item.user_data.goal === 'lose' ? '📉 Turun BB' :
             item.user_data.goal === 'maintain' ? '⚖️ Maintain' :
             item.user_data.goal === 'gain' ? '📈 Naik BB' : '💪 Bentuk Otot'}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Gender:</Text>
          <Text style={styles.detailValue}>
            {item.user_data.gender === 'male' ? '👨 Laki-laki' : '👩 Perempuan'}
          </Text>
        </View>
        
        {item.user_data.age && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Data:</Text>
            <Text style={styles.detailValue}>
              {item.user_data.age} thn, {item.user_data.height} cm, {item.user_data.weight} kg
            </Text>
          </View>
        )}
      </View>
      
      <View style={styles.viewDetailButton}>
        <Text style={styles.viewDetailText}>Lihat Detail →</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading history...</Text>
      </View>
    );
  }

  if (history.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyIcon}>📋</Text>
        <Text style={styles.emptyText}>Belum ada history</Text>
        <Text style={styles.emptySubtext}>
          Lakukan analisis untuk menyimpan history
        </Text>
        <TouchableOpacity
          style={styles.emptyButton}
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.emptyButtonText}>Mulai Analisis</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Riwayat Analisis</Text>
        <Text style={styles.headerSubtitle}>{history.length} analisis tersimpan</Text>
      </View>
      
      <FlatList
        data={history}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
      />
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
    padding: 20,
  },
  header: {
    padding: 20,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  loadingText: {
    color: Colors.textSecondary,
    marginTop: 16,
    fontSize: 14,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 24,
  },
  emptyButtonText: {
    color: Colors.background,
    fontSize: 16,
    fontWeight: 'bold',
  },
  listContainer: {
    padding: 20,
    paddingTop: 8,
  },
  historyCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 24,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  cardDate: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  deleteButton: {
    padding: 8,
  },
  deleteIcon: {
    fontSize: 20,
  },
  cardDetails: {
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  detailValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '600',
  },
  viewDetailButton: {
    paddingTop: 12,
    alignItems: 'center',
  },
  viewDetailText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
});

export default HistoryScreen;