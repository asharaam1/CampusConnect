import React, { useEffect } from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';

const SplashScreen = () => {
  useEffect(() => {
    const timeout = setTimeout(() => {
      // Navigate to the next screen here if using navigation
    }, 2000);

    return () => clearTimeout(timeout);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4b7bec" />
      <View style={styles.brandContainer}>
        <Text style={styles.title}>CampusConnect</Text>
        <Text style={styles.subtitle}>Connecting students, simplifying campus life.</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#4b7bec',
    paddingHorizontal: 24,
  },
  brandContainer: {
    alignItems: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 12,
  },
  subtitle: {
    color: '#d1e0ff',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default SplashScreen;
