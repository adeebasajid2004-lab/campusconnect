import { useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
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
const STORAGE_KEY = "studentProducts";
const PROFILE_KEY = "studentProfile";

type StudentProfile = {
  id?: string;
  userId?: string;
  studentId?: string;
  providerId?: string;
  registrationNumber?: string;
  fullName?: string;
  studentName?: string;
  department?: string;
  profileImage?: string | null;
};

type Product = {
  id: string;
  name: string;
  title: string;
  category: string;
  price: string;
  condition: string;
  description: string;
  imageUri: string;

  // PROVIDER INFORMATION
  providerId: string;
  providerName: string;
  providerDepartment: string;
  providerImage: string | null;
};

export default function AddProductScreen() {
  const { width } = useWindowDimensions();

  const [imageUri, setImageUri] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState("");
  const [description, setDescription] = useState("");

  const [publishing, setPublishing] = useState(false);

  // SELECT IMAGE FROM GALLERY
  const uploadPhoto = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow gallery access to upload your product photo.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        setImageUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Unable to open your gallery.");
    }
  };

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

  // PUBLISH PRODUCT
  const publishProduct = async () => {
    Keyboard.dismiss();

    if (publishing) return;

    if (
      !imageUri ||
      !title.trim() ||
      !category.trim() ||
      !price.trim() ||
      !condition.trim() ||
      !description.trim()
    ) {
      Alert.alert(
        "Required Fields",
        "Please upload a photo and complete all product details.",
      );
      return;
    }

    try {
      setPublishing(true);

      // GET CURRENT STUDENT INFORMATION
      const profile = await loadStudentProfile();

      // GET EXISTING PRODUCTS
      const savedData = await AsyncStorage.getItem(STORAGE_KEY);

      let existingProducts: Product[] = [];

      if (savedData) {
        const parsed = JSON.parse(savedData);

        if (Array.isArray(parsed)) {
          existingProducts = parsed;
        }
      }

      // CREATE PRODUCT
      const newProduct: Product = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,

        name: title.trim(),
        title: title.trim(),
        category: category.trim(),
        price: price.trim(),
        condition: condition.trim(),
        description: description.trim(),
        imageUri,

        // SAVE SELLER INFORMATION
        providerId: String(profile.studentId),
        providerName: profile.fullName || "Student",
        providerDepartment: profile.department || "Department not specified",
        providerImage: profile.profileImage || null,
      };

      // SAVE PRODUCT
      const updatedProducts = [newProduct, ...existingProducts];

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProducts));

      Alert.alert(
        "Product Published",
        "Your product has been successfully published!",
        [
          {
            text: "OK",
            onPress: () => {
              router.replace("/my-listings" as any);
            },
          },
        ],
      );
    } catch (error) {
      console.log("Publishing error:", error);

      Alert.alert(
        "Error",
        error instanceof Error
          ? error.message
          : "Unable to publish your product. Please try again.",
      );
    } finally {
      setPublishing(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Add Product</Text>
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
              paddingHorizontal: width < 360 ? 14 : 20,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* UPLOAD PRODUCT PHOTO */}
          <TouchableOpacity
            style={styles.uploadBox}
            activeOpacity={0.8}
            onPress={uploadPhoto}
          >
            {imageUri ? (
              <>
                <Image
                  source={{ uri: imageUri }}
                  style={styles.uploadedImage}
                  resizeMode="cover"
                />

                <View style={styles.changePhotoButton}>
                  <Ionicons name="camera-outline" size={17} color="#FFFFFF" />

                  <Text style={styles.changePhotoText}>Change photo</Text>
                </View>
              </>
            ) : (
              <View style={styles.uploadPlaceholder}>
                <Ionicons name="add" size={23} color={NAVY} />

                <Text style={styles.uploadText}>Upload photos</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* TITLE */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Title</Text>

            <TextInput
              style={styles.input}
              placeholder="Title"
              placeholderTextColor="#888888"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          {/* CATEGORY */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Category</Text>

            <TextInput
              style={styles.input}
              placeholder="Category"
              placeholderTextColor="#888888"
              value={category}
              onChangeText={setCategory}
            />
          </View>

          {/* PRICE */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Price</Text>

            <TextInput
              style={styles.input}
              placeholder="Price"
              placeholderTextColor="#888888"
              value={price}
              onChangeText={setPrice}
              keyboardType="decimal-pad"
            />
          </View>

          {/* CONDITION */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Condition</Text>

            <TextInput
              style={styles.input}
              placeholder="Condition"
              placeholderTextColor="#888888"
              value={condition}
              onChangeText={setCondition}
            />
          </View>

          {/* DESCRIPTION */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description</Text>

            <TextInput
              style={[styles.input, styles.descriptionInput]}
              placeholder="Description"
              placeholderTextColor="#888888"
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* PUBLISH BUTTON */}
          <TouchableOpacity
            style={[styles.publishButton, publishing && styles.disabledButton]}
            activeOpacity={0.8}
            onPress={publishProduct}
            disabled={publishing}
          >
            {publishing ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.publishButtonText}>Publish Product</Text>
            )}
          </TouchableOpacity>

          <View style={{ height: 20 }} />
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

  keyboardContainer: {
    flex: 1,
  },

  header: {
    height: 68,
    backgroundColor: NAVY,
    justifyContent: "center",
    paddingHorizontal: 20,
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingTop: 18,
    paddingBottom: 20,
  },

  uploadBox: {
    width: "100%",
    aspectRatio: 2.08,
    borderRadius: 19,
    backgroundColor: LIGHT_BLUE,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
  },

  uploadPlaceholder: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  uploadText: {
    fontSize: 17,
    color: "#263B54",
    marginLeft: 3,
  },

  uploadedImage: {
    width: "100%",
    height: "100%",
  },

  changePhotoButton: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: NAVY,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
    flexDirection: "row",
    alignItems: "center",
  },

  changePhotoText: {
    color: "#FFFFFF",
    fontSize: 12,
    marginLeft: 5,
    fontWeight: "600",
  },

  inputGroup: {
    width: "100%",
    marginBottom: 15,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#263B54",
    marginBottom: 7,
  },

  input: {
    width: "100%",
    height: 48,
    borderWidth: 1,
    borderColor: "#D9DEDF",
    borderRadius: 13,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#222222",
    backgroundColor: "#FFFFFF",
  },

  descriptionInput: {
    height: 58,
    paddingTop: 13,
  },

  publishButton: {
    width: "100%",
    height: 55,
    backgroundColor: NAVY,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 3,
  },

  disabledButton: {
    opacity: 0.6,
  },

  publishButtonText: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
});
