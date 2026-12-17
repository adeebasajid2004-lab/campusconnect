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
  useWindowDimensions,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";

const NAVY = "#102F63";
const PROFILE_KEY = "studentProfile";
const STORAGE_KEY = "@campus_connect_services";

type StudentProfile = {
  id?: string;
  userId?: string;
  studentId?: string;
  providerId?: string;
  registrationNumber?: string;
  fullName?: string;
  studentName?: string;
  department?: string;
  semester?: string;
  skills?: string;
  about?: string;
  profileImage?: string | null;
};

type Service = {
  id: string;
  title: string;
  category: string;
  price: string;
  availability: string;
  mode: string;
  description: string;

  // PROVIDER INFORMATION
  providerId: string;
  providerName: string;
  department: string;
  providerImage: string | null;
};

export default function AddServiceScreen() {
  const { width } = useWindowDimensions();
  const compact = width < 380;

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [availability, setAvailability] = useState("");
  const [mode, setMode] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  // LOAD CURRENT STUDENT PROFILE
  const loadStudentProfile = async (): Promise<StudentProfile> => {
    const [
      storedProfile,
      storedName,
      storedStudentId,
      registrationNumber,
      storedImage,
      storedDepartment,
    ] = await Promise.all([
      AsyncStorage.getItem(PROFILE_KEY),
      AsyncStorage.getItem("studentName"),
      AsyncStorage.getItem("studentId"),
      AsyncStorage.getItem("registrationNumber"),
      AsyncStorage.getItem("profileImage"),
      AsyncStorage.getItem("department"),
    ]);

    let profile: StudentProfile = {};

    if (storedProfile) {
      try {
        profile = JSON.parse(storedProfile);
      } catch {
        profile = {};
      }
    }

    const studentId = String(
      profile.studentId ||
        profile.userId ||
        profile.id ||
        profile.providerId ||
        profile.registrationNumber ||
        storedStudentId ||
        registrationNumber ||
        "",
    );

    const studentName =
      profile.fullName?.trim() ||
      profile.studentName?.trim() ||
      storedName?.trim() ||
      "";

    const department =
      profile.department?.trim() ||
      storedDepartment?.trim() ||
      "Department not specified";

    const profileImage = profile.profileImage || storedImage || null;

    if (!studentId || !studentName) {
      throw new Error(
        "Student ID or name is missing. Please complete your profile.",
      );
    }

    return {
      ...profile,
      studentId,
      fullName: studentName,
      department,
      profileImage,
    };
  };

  // PUBLISH SERVICE
  const handlePublish = async () => {
    if (
      !title.trim() ||
      !category.trim() ||
      !price.trim() ||
      !availability.trim() ||
      !mode.trim() ||
      !description.trim()
    ) {
      Alert.alert(
        "Required Fields",
        "Please fill in all fields before publishing.",
      );
      return;
    }

    if (loading) return;

    try {
      setLoading(true);

      // GET CURRENT STUDENT
      const profile = await loadStudentProfile();

      // GET EXISTING SERVICES
      const storedServices = await AsyncStorage.getItem(STORAGE_KEY);

      let services: Service[] = [];

      if (storedServices) {
        const parsed = JSON.parse(storedServices);

        if (Array.isArray(parsed)) {
          services = parsed;
        }
      }

      // CREATE SERVICE
      const newService: Service = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,

        title: title.trim(),
        category: category.trim(),
        price: price.trim(),
        availability: availability.trim(),
        mode: mode.trim(),
        description: description.trim(),

        // SAVE PROVIDER INFORMATION
        providerId: String(profile.studentId),
        providerName: profile.fullName || "Student",
        department: profile.department || "Department not specified",
        providerImage: profile.profileImage || null,
      };

      // SAVE SERVICE
      const updatedServices = [...services, newService];

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedServices));

      // CLEAR FORM
      setTitle("");
      setCategory("");
      setPrice("");
      setAvailability("");
      setMode("");
      setDescription("");

      Alert.alert("Success", "Your service has been published successfully!", [
        {
          text: "OK",
          onPress: () => {
            router.replace("/my-services" as any);
          },
        },
      ]);
    } catch (error) {
      console.log("Error publishing service:", error);

      Alert.alert(
        "Error",
        error instanceof Error
          ? error.message
          : "Unable to publish your service. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* HEADER */}
      <View style={[styles.header, { height: compact ? 68 : 75 }]}>
        <Text style={[styles.headerTitle, { fontSize: compact ? 20 : 22 }]}>
          Add Service
        </Text>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: compact ? 16 : 20,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            <Text style={styles.formHeading}>Service Information</Text>

            {/* SERVICE TITLE */}
            <Text style={styles.label}>Service Title</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter service title"
              placeholderTextColor="#858585"
              value={title}
              onChangeText={setTitle}
            />

            {/* CATEGORY */}
            <Text style={styles.label}>Category</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter category"
              placeholderTextColor="#858585"
              value={category}
              onChangeText={setCategory}
            />

            {/* PRICE */}
            <Text style={styles.label}>Price</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter service price"
              placeholderTextColor="#858585"
              value={price}
              onChangeText={setPrice}
            />

            {/* AVAILABILITY */}
            <Text style={styles.label}>Availability</Text>

            <TextInput
              style={styles.input}
              placeholder="e.g. Monday to Friday"
              placeholderTextColor="#858585"
              value={availability}
              onChangeText={setAvailability}
            />

            {/* SERVICE MODE */}
            <Text style={styles.label}>Service Mode</Text>

            <TextInput
              style={styles.input}
              placeholder="Online / On Campus / Both"
              placeholderTextColor="#858585"
              value={mode}
              onChangeText={setMode}
            />

            {/* DESCRIPTION */}
            <Text style={styles.label}>Description</Text>

            <TextInput
              style={[styles.input, styles.descriptionInput]}
              placeholder="Describe your service..."
              placeholderTextColor="#858585"
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />

            {/* PUBLISH BUTTON */}
            <TouchableOpacity
              style={[styles.publishButton, loading && styles.disabledButton]}
              onPress={handlePublish}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.publishText}>Publish Service</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// STYLES - UNCHANGED
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  header: {
    backgroundColor: NAVY,
    justifyContent: "center",
    paddingHorizontal: 20,
  },

  headerTitle: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingTop: 15,
    paddingBottom: 25,
  },

  form: {
    width: "100%",
  },

  formHeading: {
    fontSize: 17,
    fontWeight: "bold",
    color: NAVY,
    marginBottom: 3,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#203956",
    marginBottom: 6,
    marginTop: 12,
  },

  input: {
    width: "100%",
    minHeight: 46,
    borderWidth: 1,
    borderColor: "#DDE2E3",
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 13,
    color: "#263B54",
    backgroundColor: "#FFFFFF",
  },

  descriptionInput: {
    height: 90,
    paddingTop: 10,
  },

  publishButton: {
    minHeight: 49,
    backgroundColor: NAVY,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 8,
  },

  publishText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },

  disabledButton: {
    opacity: 0.6,
  },
});
