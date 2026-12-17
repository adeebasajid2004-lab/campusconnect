import { useCallback, useState } from "react";

import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";

const NAVY = "#102F63";
const LIGHT_BLUE = "#EEF3F9";
const PROFILE_KEY = "studentProfile";

type StudentProfile = {
  fullName?: string;
  department?: string;
  semester?: string;
  skills?: string;
  about?: string;
  profileImage?: string | null;
};

export default function ProfileScreen() {
  const { width } = useWindowDimensions();

  const [studentName, setStudentName] = useState("");
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState("");
  const [about, setAbout] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(null);

  // LOAD PROFILE INFORMATION WHEN SCREEN OPENS
  useFocusEffect(
    useCallback(() => {
      const loadProfile = async () => {
        try {
          const savedProfile = await AsyncStorage.getItem(PROFILE_KEY);

          if (savedProfile) {
            const profile: StudentProfile = JSON.parse(savedProfile);

            setStudentName(profile.fullName?.trim() || "");
            setDepartment(profile.department?.trim() || "");
            setSemester(profile.semester?.trim() || "");
            setAbout(profile.about?.trim() || "");
            setProfileImage(profile.profileImage || null);
          } else {
            setStudentName("");
            setDepartment("");
            setSemester("");
            setAbout("");
            setProfileImage(null);
          }
        } catch (error) {
          console.log("Error loading profile:", error);
        }
      };

      loadProfile();
    }, []),
  );

  // SELECT PROFILE PICTURE
  const chooseProfileImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow gallery access to select your profile picture.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        const imageUri = result.assets[0].uri;

        const savedProfile = await AsyncStorage.getItem(PROFILE_KEY);

        const profile: StudentProfile = savedProfile
          ? JSON.parse(savedProfile)
          : {};

        profile.profileImage = imageUri;

        await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));

        setProfileImage(imageUri);
      }
    } catch (error) {
      Alert.alert("Error", "Unable to select profile picture.");
      console.log("Image selection error:", error);
    }
  };

  // NAVIGATION
  const openHome = () => router.replace("/home" as any);

  const openMarket = () => router.push("/market" as any);

  const openServices = () => router.push("/services" as any);

  const openChats = () => router.push("/chats" as any);

  const openEditProfile = () => router.push("/edit-profile" as any);

  const openSettings = () => router.push("/settings" as any);

  // MY LISTINGS
  const openListings = () => router.push("/my-listing" as any);

  // MY SKILLS AND SERVICES
  // Correct filename: my-services.tsx
  const openMyServices = () => {
    router.push("/my-services" as any);
  };

  // REUSABLE MENU ITEM
  const menuItem = (
    icon: keyof typeof Ionicons.glyphMap,
    title: string,
    subtitle: string,
    onPress: () => void,
  ) => (
    <TouchableOpacity
      style={styles.menuCard}
      activeOpacity={0.75}
      onPress={onPress}
    >
      <View style={styles.menuIcon}>
        <Ionicons name={icon} size={21} color={NAVY} />
      </View>

      <View style={styles.menuText}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>

      <Ionicons name="chevron-forward" size={18} color="#687789" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* STUDENT INFORMATION */}
        <View style={styles.studentCard}>
          <TouchableOpacity
            style={[
              styles.imageContainer,
              {
                width: Math.min(width * 0.19, 72),
                height: Math.min(width * 0.19, 72),
              },
            ]}
            onPress={chooseProfileImage}
            activeOpacity={0.8}
          >
            {profileImage ? (
              <Image
                source={{ uri: profileImage }}
                style={styles.profileImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="camera-outline" size={25} color={NAVY} />

                <Text style={styles.imagePlaceholderText}>Add photo</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.studentDetails}>
            <Text
              style={[
                styles.studentName,
                !studentName && styles.placeholderText,
              ]}
              numberOfLines={1}
            >
              {studentName || "Set your name"}
            </Text>

            <Text style={styles.studentInfo} numberOfLines={2}>
              {department || "Department"} · {semester || "Semester"}
            </Text>

            <TouchableOpacity onPress={chooseProfileImage}>
              <Text style={styles.changePhoto}>Change photo</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ABOUT SECTION */}
        {about.length > 0 && (
          <View style={styles.aboutSection}>
            <Text style={styles.sectionTitle}>About</Text>

            <Text style={styles.aboutText}>{about}</Text>
          </View>
        )}

        {/* PROFILE MENU */}
        <View style={styles.menuSection}>
          {menuItem(
            "bag-outline",
            "My Listings",
            "Manage products",
            openListings,
          )}

          {menuItem(
            "star-outline",
            "My Skills and Services",
            "Manage services",
            openMyServices,
          )}

          {menuItem(
            "settings-outline",
            "Settings",
            "Reset password, Help and about",
            openSettings,
          )}
        </View>

        {/* EDIT PROFILE BUTTON */}
        <TouchableOpacity
          style={styles.editButton}
          activeOpacity={0.8}
          onPress={openEditProfile}
        >
          <Ionicons
            name="create-outline"
            size={18}
            color="#FFFFFF"
            style={{ marginRight: 7 }}
          />

          <Text style={styles.editButtonText}>Edit Profile</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNavigation}>
        <TouchableOpacity style={styles.navItem} onPress={openHome}>
          <Ionicons name="home-outline" size={21} color="#737B85" />
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={openMarket}>
          <Ionicons name="bag-outline" size={21} color="#737B85" />
          <Text style={styles.navText}>Market</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={openServices}>
          <Ionicons name="star-outline" size={21} color="#737B85" />
          <Text style={styles.navText}>Services</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={openChats}>
          <Ionicons name="chatbubbles-outline" size={21} color="#737B85" />
          <Text style={styles.navText}>Chats</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="person" size={21} color={NAVY} />
          <Text style={styles.activeNavText}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// RESPONSIVE STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  header: {
    height: 82,
    backgroundColor: NAVY,
    justifyContent: "center",
    paddingHorizontal: 20,
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "bold",
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 15,
  },

  studentCard: {
    minHeight: 91,
    borderWidth: 1,
    borderColor: "#DDE2E5",
    borderRadius: 13,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
  },

  imageContainer: {
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: LIGHT_BLUE,
  },

  profileImage: {
    width: "100%",
    height: "100%",
  },

  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  imagePlaceholderText: {
    color: NAVY,
    fontSize: 9,
    marginTop: 2,
  },

  studentDetails: {
    flex: 1,
    marginLeft: 11,
  },

  studentName: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#183354",
  },

  placeholderText: {
    color: "#888888",
    fontWeight: "normal",
  },

  studentInfo: {
    fontSize: 11,
    color: "#737B85",
    marginTop: 4,
  },

  changePhoto: {
    fontSize: 11,
    color: NAVY,
    fontWeight: "600",
    marginTop: 4,
  },

  aboutSection: {
    marginTop: 17,
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#183354",
  },

  aboutText: {
    fontSize: 13,
    color: "#737B85",
    lineHeight: 19,
    marginTop: 8,
  },

  menuSection: {
    marginTop: 17,
  },

  menuCard: {
    minHeight: 66,
    borderWidth: 1,
    borderColor: "#DDE2E5",
    borderRadius: 13,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 9,
  },

  menuIcon: {
    width: 43,
    height: 43,
    borderRadius: 11,
    backgroundColor: LIGHT_BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  menuText: {
    flex: 1,
    marginLeft: 11,
  },

  menuTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#183354",
  },

  menuSubtitle: {
    fontSize: 11,
    color: "#737B85",
    marginTop: 3,
  },

  editButton: {
    height: 47,
    backgroundColor: NAVY,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    marginTop: 2,
  },

  editButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },

  bottomNavigation: {
    height: 57,
    borderTopWidth: 1,
    borderTopColor: "#E1E5E8",
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 2,
  },

  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  navText: {
    fontSize: 9,
    color: "#737B85",
    marginTop: 2,
  },

  activeNavText: {
    fontSize: 9,
    color: NAVY,
    fontWeight: "bold",
    marginTop: 2,
  },
});
