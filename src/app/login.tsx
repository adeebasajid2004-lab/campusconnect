import { useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function LoginScreen() {
  const { width } = useWindowDimensions();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    // Check empty fields
    if (!email.trim() || !password.trim()) {
      Alert.alert(
        "Required Fields",
        "Please enter your university email and password.",
      );
      return;
    }

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    // Navigate directly to Home screen
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      router.replace("/home" as any);
    }, 800);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={[styles.content, { paddingHorizontal: width * 0.075 }]}>
            {/* LOGO */}
            <Image
              source={require("../../assets/images/logo.jpeg")}
              style={styles.logo}
              resizeMode="contain"
            />

            {/* HEADING */}
            <Text style={styles.heading}>Welcome back</Text>

            {/* UNIVERSITY EMAIL */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>University email</Text>

              <TextInput
                style={styles.input}
                placeholder="University email"
                placeholderTextColor="#999999"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
              />
            </View>

            {/* PASSWORD */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Password</Text>

              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#999999"
                secureTextEntry
                autoCapitalize="none"
                value={password}
                onChangeText={setPassword}
              />
            </View>

            {/* FORGOT PASSWORD */}
            <TouchableOpacity
              style={styles.forgotButton}
              activeOpacity={0.7}
              onPress={() => router.push("/forgot-password" as any)}
            >
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>

            {/* LOGIN BUTTON */}
            <TouchableOpacity
              style={[styles.loginButton, loading && { opacity: 0.7 }]}
              activeOpacity={0.8}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.loginText}>Log In</Text>
              )}
            </TouchableOpacity>

            {/* CREATE ACCOUNT */}
            <View style={styles.accountContainer}>
              <Text style={styles.accountText}>New here? </Text>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => router.push("/create-account" as any)}
              >
                <Text style={styles.createAccountText}>Create an account</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
  },

  content: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 22,
  },

  logo: {
    width: 115,
    height: 115,
    marginBottom: 13,
  },

  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#102F63",
    textAlign: "center",
    marginBottom: 23,
  },

  inputContainer: {
    width: "100%",
    marginBottom: 13,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#183354",
    marginBottom: 7,
    marginLeft: 3,
  },

  input: {
    width: "100%",
    height: 51,
    borderWidth: 1,
    borderColor: "#D9DEDF",
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#222222",
    backgroundColor: "#FFFFFF",
  },

  forgotButton: {
    width: "100%",
    alignItems: "flex-end",
    marginBottom: 20,
  },

  forgotText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#102F63",
  },

  loginButton: {
    width: "100%",
    height: 52,
    backgroundColor: "#102F63",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  loginText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },

  accountContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 19,
    flexWrap: "wrap",
  },

  accountText: {
    fontSize: 13,
    color: "#697586",
  },

  createAccountText: {
    fontSize: 13,
    color: "#102F63",
    fontWeight: "bold",
  },
});
