import { useState } from "react";

import {
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

const NAVY = "#102F63";
const WHITE = "#FFFFFF";
const GRAY = "#A0A0A0";

export default function NotificationsScreen() {
  const { width } = useWindowDimensions();

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const toggleNotifications = () => {
    setNotificationsEnabled((previous) => !previous);
  };

  return (
    <View style={styles.container}>
      {/* Status Bar */}
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View
        style={[
          styles.header,
          {
            height: Math.min(width * 0.28, 110),
            paddingHorizontal: width * 0.06,
          },
        ]}
      >
        <Text
          style={[
            styles.headerTitle,
            { fontSize: Math.min(width * 0.075, 29) },
          ]}
        >
          Notifications
        </Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.notificationRow}>
          <View style={styles.leftContent}>
            <Ionicons name="notifications-outline" size={23} color={NAVY} />

            <Text style={styles.notificationText}>Notifications</Text>
          </View>

          {/* Toggle Button */}
          <TouchableOpacity
            style={[
              styles.toggleButton,
              {
                backgroundColor: notificationsEnabled ? NAVY : GRAY,
              },
            ]}
            onPress={toggleNotifications}
            activeOpacity={0.8}
            accessibilityRole="switch"
            accessibilityLabel="Notifications"
            accessibilityState={{
              checked: notificationsEnabled,
            }}
          >
            <View
              style={[
                styles.toggleCircle,
                {
                  alignSelf: notificationsEnabled ? "flex-end" : "flex-start",
                },
              ]}
            >
              <Ionicons
                name={notificationsEnabled ? "checkmark" : "close"}
                size={19}
                color={notificationsEnabled ? NAVY : GRAY}
              />
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: WHITE,
  },

  header: {
    backgroundColor: NAVY,
    justifyContent: "center",
  },

  headerTitle: {
    color: WHITE,
    fontWeight: "bold",
  },

  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 22,
  },

  notificationRow: {
    minHeight: 75,
    borderWidth: 1.5,
    borderColor: NAVY,
    borderRadius: 12,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  leftContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  notificationText: {
    color: NAVY,
    fontSize: 16,
    fontWeight: "600",
  },

  toggleButton: {
    width: 62,
    height: 34,
    borderRadius: 20,
    padding: 3,
    justifyContent: "center",
  },

  toggleCircle: {
    width: 28,
    height: 28,
    borderRadius: 20,
    backgroundColor: WHITE,
    alignItems: "center",
    justifyContent: "center",
  },
});
