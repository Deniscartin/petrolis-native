import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { AuthProvider, useAuth } from '../../contexts/AuthContext';
import LoginScreen from '../../screens/LoginScreen';

import DriverDashboardScreen from '../../screens/DriverDashboardScreen';

function AppContent() {
  const { userProfile, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  // Only show dashboard if user is logged in and is a driver
  if (userProfile && userProfile.role === 'autista') {
    return <DriverDashboardScreen />;
  }

  return <LoginScreen />;
}

export default function HomeScreen() {
  return (
    <AuthProvider>
      <View style={styles.container}>
        <AppContent />
      </View>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
});
