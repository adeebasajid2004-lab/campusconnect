import { useState } from "react";

import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");

  // Send Reset Link
  const handleResetPassword = () => {
    if (!email.trim()) {
      Alert.alert("Required Field", "Please enter your university email.");
      return;
    }

    if (!email.includes("@") || !email.includes(".")) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    Alert.alert(
      "Request Received",
      "Password reset functionality will be available after connecting Firebase.",
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <StatusBar style="light" />

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Forgot Password</Text>
      </View>

      {/* MAIN CONTENT */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* HEADING */}
        <Text style={styles.heading}>Reset your password</Text>

        {/* DESCRIPTION */}
        <Text style={styles.description}>
          Enter your university email and we will send a reset link.
        </Text>

        {/* EMAIL LABEL */}
        <Text style={styles.label}>University email</Text>

        {/* EMAIL INPUT */}
        <TextInput
          style={styles.input}
          placeholder="University email"
          placeholderTextColor="#888888"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
          returnKeyType="done"
        />

        {/* SEND RESET LINK */}
        <TouchableOpacity
          style={styles.resetButton}
          activeOpacity={0.8}
          onPress={handleResetPassword}
        >
          <Text style={styles.resetButtonText}>Send Reset Link</Text>
        </TouchableOpacity>

        {/* BACK TO LOGIN */}
        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.8}
          onPress={() => router.replace("/login")}
        >
          <Text style={styles.backButtonText}>Back to Login</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  // HEADER
  header: {
    height: 85,
    backgroundColor: "#102F63",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingTop: 10,
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "bold",
  },

  // SCROLL CONTENT
  scrollView: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 25,
  },

  // HEADING
  heading: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#183354",
    marginBottom: 13,
  },

  description: {
    fontSize: 15,
    color: "#697586",
    lineHeight: 22,
    marginBottom: 25,
  },

  // EMAIL LABEL
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#183354",
    marginBottom: 9,
  },

  // EMAIL INPUT
  input: {
    height: 55,
    width: "100%",
    borderWidth: 1,
    borderColor: "#D9DEDF",
    borderRadius: 13,
    paddingHorizontal: 15,
    fontSize: 15,
    color: "#222222",
    backgroundColor: "#FFFFFF",
    marginBottom: 17,
  },

  // RESET BUTTON
  resetButton: {
    height: 54,
    width: "100%",
    backgroundColor: "#102F63",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },

  resetButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  // BACK BUTTON
  backButton: {
    height: 54,
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#102F63",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  backButtonText: {
    color: "#183354",
    fontSize: 16,
    fontWeight: "bold",
  },
});
