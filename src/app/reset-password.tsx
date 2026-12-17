import { useState } from "react";

import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";

const NAVY = "#18345C";
const BACKGROUND = "#F4F6FB";
const WHITE = "#FFFFFF";
const TEXT = "#18345C";
const GREY = "#75808D";

export default function ResetPasswordScreen() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const validatePassword = () => {
    if (!newPassword || !confirmPassword) {
      Alert.alert("Required", "Please fill in both password fields.");
      return false;
    }

    if (newPassword.length < 8) {
      Alert.alert(
        "Weak Password",
        "Password must contain at least 8 characters.",
      );
      return false;
    }

    if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      Alert.alert(
        "Invalid Password",
        "Password must contain both letters and numbers.",
      );
      return false;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Password Mismatch", "Passwords do not match.");
      return false;
    }

    return true;
  };

  // FRONTEND-ONLY PASSWORD UPDATE
  const handleUpdatePassword = () => {
    if (!validatePassword()) return;

    setLoading(true);

    setTimeout(() => {
      setLoading(false);

      Alert.alert("Success", "Your password has been updated successfully.", [
        {
          text: "OK",
          onPress: () => {
            setNewPassword("");
            setConfirmPassword("");
            router.back();
          },
        },
      ]);
    }, 800);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={27} color={WHITE} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Reset Password</Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          {/* LOCK ICON */}
          <View style={styles.lockContainer}>
            <Ionicons name="lock-closed-outline" size={53} color={NAVY} />
          </View>

          {/* HEADING */}
          <Text style={styles.heading}>Set a new password</Text>

          <Text style={styles.description}>
            Choose a password you have not used before.
          </Text>

          {/* NEW PASSWORD */}
          <Text style={styles.label}>New password</Text>

          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={21} color={GREY} />

            <TextInput
              style={styles.input}
              placeholder="Enter new password"
              placeholderTextColor="#858585"
              secureTextEntry={!showNewPassword}
              value={newPassword}
              onChangeText={setNewPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <TouchableOpacity
              onPress={() => setShowNewPassword(!showNewPassword)}
            >
              <Ionicons
                name={showNewPassword ? "eye-off-outline" : "eye-outline"}
                size={22}
                color={GREY}
              />
            </TouchableOpacity>
          </View>

          {/* CONFIRM PASSWORD */}
          <Text style={styles.label}>Confirm new password</Text>

          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={21} color={GREY} />

            <TextInput
              style={styles.input}
              placeholder="Re-enter new password"
              placeholderTextColor="#858585"
              secureTextEntry={!showConfirmPassword}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <TouchableOpacity
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <Ionicons
                name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                size={22}
                color={GREY}
              />
            </TouchableOpacity>
          </View>

          {/* PASSWORD INSTRUCTIONS */}
          <Text style={styles.hint}>
            Use at least 8 characters with letters and numbers.
          </Text>

          {/* UPDATE BUTTON */}
          <TouchableOpacity
            style={[styles.updateButton, loading && { opacity: 0.6 }]}
            onPress={handleUpdatePassword}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color={WHITE} size="small" />
            ) : (
              <Text style={styles.updateButtonText}>Update Password</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },

  header: {
    height: 85,
    backgroundColor: NAVY,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
  },

  backButton: {
    marginRight: 12,
    padding: 3,
  },

  headerTitle: {
    fontSize: 23,
    fontWeight: "bold",
    color: WHITE,
  },

  content: {
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 25,
  },

  lockContainer: {
    width: 105,
    height: 105,
    borderRadius: 60,
    backgroundColor: "#DFEBFF",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 18,
  },

  heading: {
    fontSize: 23,
    fontWeight: "bold",
    color: TEXT,
    marginBottom: 8,
  },

  description: {
    fontSize: 14,
    color: "#727985",
    marginBottom: 20,
    lineHeight: 21,
  },

  label: {
    fontSize: 15,
    fontWeight: "600",
    color: TEXT,
    marginBottom: 8,
  },

  inputContainer: {
    height: 55,
    backgroundColor: WHITE,
    borderWidth: 1,
    borderColor: "#DDE1E7",
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    marginBottom: 17,
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: TEXT,
    marginLeft: 12,
    marginRight: 8,
  },

  hint: {
    fontSize: 12,
    color: "#737B87",
    marginTop: -3,
    marginBottom: 20,
    lineHeight: 18,
  },

  updateButton: {
    height: 54,
    backgroundColor: NAVY,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  updateButtonText: {
    color: WHITE,
    fontSize: 16,
    fontWeight: "bold",
  },
});
