import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AppButton from "../components/common/AppButton";
import AppInput from "../components/common/AppInput";
import AppCard from "../components/common/AppCard";

export default function ComponentShowcaseScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>AppButton</Text>
      <View style={styles.section}>
        <AppButton title="Primary Button" onPress={() => Alert.alert("Primary pressed")} />
        <AppButton
          title="Secondary Button"
          onPress={() => Alert.alert("Secondary pressed")}
          variant="secondary"
        />
        <AppButton
          title="Danger Button"
          onPress={() => Alert.alert("Danger pressed")}
          variant="danger"
        />
        <AppButton title="Loading Button" onPress={() => {}} loading />
        <AppButton title="Disabled Button" onPress={() => {}} disabled />
      </View>

      <Text style={styles.sectionTitle}>AppInput</Text>
      <View style={styles.section}>
        <AppInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
        />
        <AppInput
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        <AppInput
          placeholder="Search"
          leftIcon={<Ionicons name="search-outline" size={20} color="#6B7280" />}
          value={email}
          onChangeText={setEmail}
        />
        <AppInput
          placeholder="Invalid input"
          error="This field is required"
          value=""
          onChangeText={() => {} }
        />
      </View>

      <Text style={styles.sectionTitle}>AppCard</Text>
      <View style={styles.section}>
        <AppCard
          title="Campus Events"
          subtitle="Stay updated with the latest campus activities."
          imageUrl="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=60"
          onPress={() => Alert.alert("Card pressed", "Campus Events")}
        />
        <AppCard
          title="No image card"
          subtitle="This card demonstrates a text-only layout."
          onPress={() => Alert.alert("Card pressed", "No image")}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  section: {
    marginBottom: 28,
  },
});
