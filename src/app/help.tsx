import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";

const NAVY = "#102F63";
const WHITE = "#FFFFFF";

export default function HelpScreen() {
  const { width } = useWindowDimensions();

  const openHelper = () => {
    Alert.alert(
      "Coming Soon",
      "Campus Connect Helper will be available in a future update.",
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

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
          Help
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.helperButton}
          onPress={openHelper}
          activeOpacity={0.7}
        >
          <View style={styles.leftContent}>
            <Ionicons name="book-outline" size={22} color={NAVY} />

            <Text style={styles.helperText}>Campus Connect Helper</Text>
          </View>

          <Ionicons name="chevron-forward" size={22} color={NAVY} />
        </TouchableOpacity>
      </ScrollView>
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
  },

  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 22,
  },

  helperButton: {
    minHeight: 65,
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

  helperText: {
    color: NAVY,
    fontSize: 15,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});
