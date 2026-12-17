import { useEffect, useState } from "react";

import {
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

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";

const NAVY = "#102F63";
const LIGHT_BLUE = "#EEF3F9";
const BORDER = "#DDE2E5";

const PROFILE_KEY = "studentProfile";

export default function EditProfileScreen() {
  const { width } = useWindowDimensions();

  const [fullName, setFullName] = useState("");
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState("");
  const [skills, setSkills] = useState("");
  const [about, setAbout] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);

  // LOAD PREVIOUSLY SAVED PROFILE
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const savedProfile = await AsyncStorage.getItem(PROFILE_KEY);

        if (savedProfile) {
          const profile = JSON.parse(savedProfile);

          setFullName(profile.fullName || "");
          setDepartment(profile.department || "");
          setSemester(profile.semester || "");
          setSkills(profile.skills || "");
          setAbout(profile.about || "");
          setProfileImage(profile.profileImage || null);
        }
      } catch (error) {
        console.log("Error loading profile:", error);
      }
    };

    loadProfile();
  }, []);

  // SELECT OR CHANGE PROFILE PICTURE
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
        setProfileImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Unable to open your gallery.");
    }
  };

  // SAVE PROFILE INFORMATION
  const saveChanges = async () => {
    try {
      setLoading(true);

      const profileData = {
        fullName: fullName.trim(),
        department: department.trim(),
        semester: semester.trim(),
        skills: skills.trim(),
        about: about.trim(),
        profileImage: profileImage,
      };

      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profileData));

      Alert.alert(
        "Profile Updated",
        "Your profile information has been saved successfully.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ],
      );
    } catch (error) {
      Alert.alert("Error", "Unable to save your profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Edit Profile</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: width * 0.042,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* PROFILE PICTURE */}
          <TouchableOpacity
            style={[
              styles.imageContainer,
              { height: Math.min(width * 0.44, 200) },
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
                <Ionicons name="camera-outline" size={29} color={NAVY} />

                <Text style={styles.imagePlaceholderText}>
                  Add or change picture
                </Text>
              </View>
            )}
          </TouchableOpacity>

          {/* FULL NAME */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Full name</Text>

            <TextInput
              style={styles.input}
              placeholder="Full name"
              placeholderTextColor="#888888"
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
            />
          </View>

          {/* DEPARTMENT */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Department</Text>

            <TextInput
              style={styles.input}
              placeholder="Department"
              placeholderTextColor="#888888"
              value={department}
              onChangeText={setDepartment}
            />
          </View>

          {/* SEMESTER */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Semester</Text>

            <TextInput
              style={styles.input}
              placeholder="Semester"
              placeholderTextColor="#888888"
              value={semester}
              onChangeText={setSemester}
            />
          </View>

          {/* SKILLS */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Skills</Text>

            <TextInput
              style={styles.input}
              placeholder="Skills"
              placeholderTextColor="#888888"
              value={skills}
              onChangeText={setSkills}
            />
          </View>

          {/* ABOUT */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>About</Text>

            <TextInput
              style={styles.input}
              placeholder="About"
              placeholderTextColor="#888888"
              value={about}
              onChangeText={setAbout}
            />
          </View>

          {/* SAVE CHANGES BUTTON */}
          <TouchableOpacity
            style={[styles.saveButton, loading && styles.disabledButton]}
            activeOpacity={0.8}
            onPress={saveChanges}
            disabled={loading}
          >
            <Text style={styles.saveButtonText}>
              {loading ? "Saving..." : "Save Changes"}
            </Text>
          </TouchableOpacity>

          <View style={styles.bottomSpace} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  keyboardContainer: {
    flex: 1,
  },

  // HEADER
  header: {
    height: 88,
    backgroundColor: NAVY,
    justifyContent: "center",
    paddingHorizontal: 19,
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "bold",
  },

  // SCROLL VIEW
  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingTop: 18,
    paddingBottom: 15,
  },

  // PROFILE IMAGE
  imageContainer: {
    width: "100%",
    backgroundColor: LIGHT_BLUE,
    borderRadius: 17,
    overflow: "hidden",
    marginBottom: 17,
  },

  imagePlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  imagePlaceholderText: {
    fontSize: 17,
    color: "#183354",
    marginTop: 7,
  },

  profileImage: {
    width: "100%",
    height: "100%",
  },

  // INPUT FIELDS
  inputContainer: {
    width: "100%",
    marginBottom: 13,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#183354",
    marginBottom: 7,
  },

  input: {
    width: "100%",
    height: 54,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 13,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#222222",
    backgroundColor: "#FFFFFF",
  },

  // SAVE BUTTON
  saveButton: {
    width: "100%",
    height: 57,
    backgroundColor: NAVY,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 5,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },

  disabledButton: {
    opacity: 0.6,
  },

  bottomSpace: {
    height: 20,
  },
});
