import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";

const NAVY = "#102F63";
const LIGHT_BLUE = "#EEF3F9";
const WHITE = "#FFFFFF";
const TEXT = "#183451";
const GREY = "#707782";

export default function SettingsScreen() {
  // Settings navigation
  const openResetPassword = () => {
    router.push("/reset-password" as any);
  };

  const openNotifications = () => {
    router.push("/notifications" as any);
  };

  const openHelp = () => {
    router.push("/help" as any);
  };

  const openAbout = () => {
    router.push("/about" as any);
  };

  // Logout
  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          try {
            await AsyncStorage.removeItem("campusConnectStudentSession");

            router.replace("/login" as any);
          } catch (error) {
            Alert.alert("Logout Error", "Unable to log out. Please try again.");
          }
        },
      },
    ]);
  };

  // Bottom navigation
  const navigateTo = (screen: string) => {
    router.replace(screen as any);
  };

  // Reusable setting item
  const SettingItem = ({
    icon,
    title,
    subtitle,
    onPress,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      style={styles.settingCard}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={25} color={NAVY} />
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.optionTitle}>{title}</Text>
        <Text style={styles.optionSubtitle}>{subtitle}</Text>
      </View>

      <Ionicons name="chevron-forward" size={20} color={GREY} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      {/* Settings Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <SettingItem
          icon="lock-closed-outline"
          title="Reset password"
          subtitle="Change your password"
          onPress={openResetPassword}
        />

        <SettingItem
          icon="notifications-outline"
          title="Notifications"
          subtitle="Messages and updates"
          onPress={openNotifications}
        />

        <SettingItem
          icon="help-circle-outline"
          title="Help"
          subtitle="Questions and support"
          onPress={openHelp}
        />

        <SettingItem
          icon="information-circle-outline"
          title="About"
          subtitle="About Campus Connect"
          onPress={openAbout}
        />

        {/* Logout */}
        <TouchableOpacity
          style={styles.logoutButton}
          activeOpacity={0.7}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={21} color={NAVY} />

          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNavigation}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigateTo("/home")}
        >
          <Ionicons name="home-outline" size={26} color={GREY} />
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigateTo("/market")}
        >
          <Ionicons name="bag-outline" size={26} color={GREY} />
          <Text style={styles.navText}>Market</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigateTo("/services")}
        >
          <Ionicons name="star-outline" size={26} color={GREY} />
          <Text style={styles.navText}>Services</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigateTo("/chats")}
        >
          <Ionicons name="chatbubbles-outline" size={26} color={GREY} />
          <Text style={styles.navText}>Chats</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigateTo("/profile")}
        >
          <Ionicons name="person-outline" size={26} color={NAVY} />

          <Text style={[styles.navText, styles.activeNavText]}>Profile</Text>
        </TouchableOpacity>
      </View>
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
    color: WHITE,
    fontSize: 24,
    fontWeight: "bold",
  },

  // ScrollView
  scrollView: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 20,
  },

  // Settings Cards
  settingCard: {
    minHeight: 82,
    borderWidth: 1,
    borderColor: "#DDE2E6",
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    marginBottom: 14,
    backgroundColor: WHITE,
  },

  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: LIGHT_BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  textContainer: {
    flex: 1,
    marginLeft: 13,
  },

  optionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: TEXT,
    marginBottom: 4,
  },

  optionSubtitle: {
    fontSize: 12,
    color: GREY,
  },

  // Logout
  logoutButton: {
    height: 55,
    borderWidth: 1.5,
    borderColor: NAVY,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 5,
    backgroundColor: WHITE,
  },

  logoutText: {
    fontSize: 16,
    fontWeight: "bold",
    color: TEXT,
  },

  // Bottom Navigation
  bottomNavigation: {
    height: 65,
    borderTopWidth: 1,
    borderTopColor: "#DDE2E6",
    backgroundColor: WHITE,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 3,
  },

  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },

  navText: {
    fontSize: 10,
    color: GREY,
    fontWeight: "500",
  },

  activeNavText: {
    color: NAVY,
    fontWeight: "bold",
  },
});
