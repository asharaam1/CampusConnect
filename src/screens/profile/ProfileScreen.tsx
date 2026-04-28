import React, { useLayoutEffect } from 'react'
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native'
import AppButton from '../../components/common/AppButton'
import { useAuth } from '../../hooks/useAuth'

const ProfileScreen = ({ navigation }: { navigation: any }) => {
  const { user, logout, loading, error } = useAuth();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={logout} style={styles.headerButton}>
          <Text style={styles.headerButtonText}>Logout</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, logout, loading]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      <Text style={styles.label}>Signed in as</Text>
      <Text style={styles.value}>{user?.email ?? "Unknown user"}</Text>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <AppButton
        title="Logout"
        onPress={logout}
        loading={loading}
        variant="secondary"
      />
    </View>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#F8FAFC",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 12,
    color: "#111827",
  },
  label: {
    color: "#6B7280",
    marginBottom: 6,
  },
  value: {
    color: "#111827",
    fontSize: 18,
    marginBottom: 24,
  },
  errorText: {
    color: "#B91C1C",
    marginBottom: 12,
  },
  headerButton: {
    marginRight: 16,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "rgba(255,255,255,0.16)",
    borderRadius: 8,
  },
  headerButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
});