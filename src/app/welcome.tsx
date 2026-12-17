import {
    Image,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { router } from "expo-router";

export default function WelcomeScreen() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.content}>
        {/* Campus Connect Logo */}
        <Image
          source={require("../../assets/images/logo.jpeg")}
          style={styles.logo}
          resizeMode="contain"
        />

        {/* Welcome Heading */}
        <Text style={styles.heading}>Welcome to Campus{"\n"}Connect</Text>

        {/* Description */}
        <Text style={styles.description}>
          Buy, sell, share skills and chat with students on your campus.
        </Text>

        {/* Login Button */}
        <TouchableOpacity
          style={styles.loginButton}
          activeOpacity={0.8}
          onPress={() => router.push("/login" as any)}
        >
          <Text style={styles.loginText}>Login</Text>
        </TouchableOpacity>

        {/* Create Account Button */}
        <TouchableOpacity
          style={styles.createButton}
          activeOpacity={0.8}
          onPress={() => router.push("/create-account" as any)}
        >
          <Text style={styles.createText}>Create account</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "Grey",
  },

  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },

  logo: {
    width: 230,
    height: 230,
    marginBottom: 20,
  },

  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#102F63",
    textAlign: "center",
    lineHeight: 36,
    marginBottom: 38,
  },

  description: {
    fontSize: 16,
    color: "#697586",
    textAlign: "center",
    lineHeight: 25,
    marginBottom: 32,
  },

  loginButton: {
    width: "100%",
    height: 54,
    backgroundColor: "#102F63",
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },

  loginText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },

  createButton: {
    width: "100%",
    height: 54,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#102F63",
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
  },

  createText: {
    color: "#102F63",
    fontSize: 18,
    fontWeight: "bold",
  },
});
