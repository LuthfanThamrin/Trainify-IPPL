import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider, useAuth } from './context/AuthContext';

// Screens
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';
import HomeScreen from './screens/HomeScreen';
import PhotoUploadScreen from './screens/PhotoUploadScreen';
import DataInputScreen from './screens/DataInputScreen';
import QuickAnalysisScreen from './screens/QuickAnalysisScreen';
import ResultScreen from './screens/ResultScreen';
import HistoryScreen from './screens/HistoryScreen';

const Stack = createStackNavigator();

// Auth Stack (belum login)
function AuthStack() {
  return (
    <Stack.Navigator 
      screenOptions={{
        headerShown: false // Hide header di login/register
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen 
        name="ForgotPassword" 
        component={ForgotPasswordScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

// Main Stack (sudah login)
function MainStack() {
  return (
    <Stack.Navigator 
      screenOptions={{
        headerStyle: {
          backgroundColor: '#1e5f37ff',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Beranda' }}
      />
      <Stack.Screen
        name="QuickAnalysis"
        component={QuickAnalysisScreen}
        options={{ title: 'Analisis Cepat' }}
      />
      <Stack.Screen 
        name="PhotoUpload" 
        component={PhotoUploadScreen} 
        options={{ title: 'Upload Foto' }}
      />
      <Stack.Screen 
        name="DataInput" 
        component={DataInputScreen} 
        options={{ title: 'Input Data' }}
      />
      <Stack.Screen 
        name="Result" 
        component={ResultScreen} 
        options={{ title: 'Hasil Analisis' }}
      />
      <Stack.Screen 
        name="History" 
        component={HistoryScreen}
        options={{ title: 'Riwayat Analisis' }}
      />
    </Stack.Navigator>
  );
}

// Root Navigator (decide AuthStack atau MainStack)
function RootNavigator() {
  const { isAuthenticated, loading } = useAuth();

  // Loading state (cek token di AsyncStorage)
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  // Show AuthStack atau MainStack based on auth
  return isAuthenticated ? <MainStack /> : <AuthStack />;
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
  },
});