import { router } from "expo-router";
import { useEffect } from "react";
import { Image, StatusBar, StyleSheet, Text, View } from "react-native";

export default function Index() {
  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/welcome");
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.content}>
        <Image
          source={require("../../assets/images/logo1.jpeg")}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.appName}>Campus Connect</Text>

        <Text style={styles.tagline}>Connect, Share & Grow</Text>
      </View>

      <Text style={styles.footer}>Your Campus, Your Community</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#102B50",
    justifyContent: "center",
    alignItems: "center",
  },

  content: {
    alignItems: "center",
  },

  logo: {
    width: 170,
    height: 170,
    marginBottom: 20,
  },

  appName: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },

  tagline: {
    color: "#FFFFFF",
    fontSize: 16,
    marginTop: 12,
    letterSpacing: 1,
  },

  footer: {
    position: "absolute",
    bottom: 40,
    color: "#FFFFFF",
    fontSize: 13,
  },
});
