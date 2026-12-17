import {
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

const NAVY = "#102F63";
const LIGHT_BLUE = "#EEF3F9";
const WHITE = "#FFFFFF";
const GREY = "#727C87";

export default function AboutScreen() {
  const { width } = useWindowDimensions();

  const isSmallScreen = width < 360;

  const horizontalPadding = isSmallScreen ? 20 : 25;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>About</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: horizontalPadding,
          },
        ]}
      >
        {/* Campus Connect Logo */}
        <View style={styles.logoContainer}>
          <Image
            source={require("../../assets/images/logo.jpeg")}
            style={[
              styles.logo,
              {
                width: isSmallScreen ? 145 : 165,
                height: isSmallScreen ? 135 : 150,
              },
            ]}
            resizeMode="contain"
          />
        </View>

        {/* App Name */}
        <Text style={styles.appName}>Campus Connect</Text>

        {/* App Description */}
        <Text style={styles.description}>
          A platform where students buy and sell items, offer skills and
          services, and connect with each other.
        </Text>

        {/* Marketplace Card */}
        <View style={styles.featureCard}>
          <View style={styles.iconBox}>
            <Text style={styles.initial}>M</Text>
          </View>

          <View style={styles.featureTextContainer}>
            <Text style={styles.featureTitle}>Marketplace</Text>
            <Text style={styles.featureDescription}>
              Students can buy or sell products.
            </Text>
          </View>
        </View>

        {/* Skills Card */}
        <View style={styles.featureCard}>
          <View style={styles.iconBox}>
            <Text style={styles.initial}>S</Text>
          </View>

          <View style={styles.featureTextContainer}>
            <Text style={styles.featureTitle}>Skills</Text>
            <Text style={styles.featureDescription}>
              Students can offer their skills and services.
            </Text>
          </View>
        </View>

        {/* Profile Card */}
        <View style={styles.featureCard}>
          <View style={styles.iconBox}>
            <Text style={styles.initial}>P</Text>
          </View>

          <View style={styles.featureTextContainer}>
            <Text style={styles.featureTitle}>Profile</Text>
            <Text style={styles.featureDescription}>
              Students can create their profile.
            </Text>
          </View>
        </View>

        {/* App Version */}
        <Text style={styles.version}>Version 1.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: WHITE,
  },

  // Header
  header: {
    height: 95,
    backgroundColor: NAVY,
    justifyContent: "center",
    paddingHorizontal: 25,
  },

  headerTitle: {
    fontSize: 27,
    fontWeight: "bold",
    color: WHITE,
  },

  // Content
  content: {
    paddingBottom: 25,
  },

  // Logo
  logoContainer: {
    height: 165,
    justifyContent: "center",
    alignItems: "center",
  },

  logo: {
    width: 165,
    height: 150,
  },

  // App Name
  appName: {
    fontSize: 27,
    fontWeight: "bold",
    color: NAVY,
    marginBottom: 12,
  },

  // Description
  description: {
    fontSize: 15,
    color: GREY,
    lineHeight: 23,
    marginBottom: 25,
  },

  // Feature Cards
  featureCard: {
    minHeight: 85,
    borderWidth: 1,
    borderColor: "#DDE2E6",
    borderRadius: 16,
    backgroundColor: WHITE,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 13,
  },

  iconBox: {
    width: 55,
    height: 55,
    borderRadius: 14,
    backgroundColor: LIGHT_BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  initial: {
    fontSize: 21,
    fontWeight: "bold",
    color: NAVY,
  },

  featureTextContainer: {
    flex: 1,
    marginLeft: 15,
  },

  featureTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: NAVY,
    marginBottom: 4,
  },

  featureDescription: {
    fontSize: 13,
    color: GREY,
    lineHeight: 19,
  },

  // Version
  version: {
    fontSize: 13,
    color: GREY,
    textAlign: "center",
    marginTop: 5,
  },
});
