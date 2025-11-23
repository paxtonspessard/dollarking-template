/**
 * App Entry Point
 * 
 * Replace this welcome screen with your app's actual UI
 */

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet, Text, View } from 'react-native';

const App = () => {
  return (
    <SafeAreaProvider>
      <View style={styles.content}>
        <Text style={styles.title}>Welcome to Your App!</Text>
        <Text style={styles.subtitle}>React Native + Expo Template</Text>
        <Text style={styles.info}>✅ Everything is configured and ready</Text>
        <Text style={styles.note}>
          Edit src/App.tsx to start building your app
        </Text>
      </View>
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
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
  note: {
    fontSize: 14,
    color: '#888',
    marginTop: 20,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default App;
