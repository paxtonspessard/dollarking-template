/**
 * DollarKing App
 *
 * Root component with providers and navigation
 */

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, Text, View } from 'react-native';

// Core initialization
// import { initSentry } from '@core/monitoring/sentry';
import { logger } from '@core';

// Initialize monitoring (commented out for Expo Go compatibility)
// initSentry();
logger.info('App initializing', 'App');

const App = () => {
  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <View style={styles.content}>
          <Text style={styles.title}>Welcome to DollarKing!</Text>
          <Text style={styles.subtitle}>Your financial wellness journey starts here 💰</Text>
          <Text style={styles.info}>✅ Expo is running!</Text>
          <Text style={styles.step}>Connected via Expo Go</Text>
          <Text style={styles.note}>
            Start building your financial independence features...
          </Text>
        </View>
        <StatusBar style="auto" />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  info: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#333',
  },
  step: {
    fontSize: 14,
    color: '#555',
    marginBottom: 8,
    fontFamily: 'monospace',
  },
  note: {
    fontSize: 14,
    color: '#888',
    marginTop: 20,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default App;
