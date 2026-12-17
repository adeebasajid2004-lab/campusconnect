import { useCallback, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";

// COLORS
const NAVY = "#102F63";
const STORAGE_KEY = "@campus_connect_services";

// SERVICE TYPE
type Service = {
  id: string;
  title: string;
  category: string;
  price: string;
  availability: string;
  mode: string;
  description: string;
  providerId?: string;
  providerName?: string;
  department?: string;
  providerImage?: string;
};

export default function EditDeleteServicesScreen() {
  // RECEIVE SERVICE ID FROM MY-SERVICES SCREEN
  const params = useLocalSearchParams<{ id?: string | string[] }>();

  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [service, setService] = useState<Service | null>(null);

  // FORM STATES
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [availability, setAvailability] = useState("");
  const [mode, setMode] = useState("");
  const [description, setDescription] = useState("");

  // LOAD SELECTED SERVICE
  const loadService = useCallback(async () => {
    if (!id) {
      setService(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const stored = await AsyncStorage.getItem(STORAGE_KEY);

      const parsed = stored ? JSON.parse(stored) : [];

      const services: Service[] = Array.isArray(parsed) ? parsed : [];

      const selectedService = services.find(
        (item) => String(item.id) === String(id),
      );

      if (!selectedService) {
        setService(null);
        return;
      }

      setService(selectedService);

      // FILL FORM WITH SELECTED SERVICE DETAILS
      setTitle(selectedService.title || "");
      setCategory(selectedService.category || "");
      setPrice(selectedService.price || "");
      setAvailability(selectedService.availability || "");
      setMode(selectedService.mode || "");
      setDescription(selectedService.description || "");
    } catch (error) {
      console.log("Error loading service:", error);

      Alert.alert("Error", "Unable to load this service. Please try again.");

      setService(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  // RELOAD WHEN SCREEN BECOMES ACTIVE
  useFocusEffect(
    useCallback(() => {
      loadService();
    }, [loadService]),
  );

  // SAVE UPDATED SERVICE
  const saveChanges = async () => {
    if (!title.trim() || !price.trim()) {
      Alert.alert(
        "Required Fields",
        "Please enter the service title and price.",
      );
      return;
    }

    if (!id || !service) {
      Alert.alert("Error", "Service not found.");
      return;
    }

    if (saving) return;

    try {
      setSaving(true);

      const stored = await AsyncStorage.getItem(STORAGE_KEY);

      const parsed = stored ? JSON.parse(stored) : [];

      const services: Service[] = Array.isArray(parsed) ? parsed : [];

      const serviceExists = services.some(
        (item) => String(item.id) === String(id),
      );

      if (!serviceExists) {
        Alert.alert("Error", "This service no longer exists.");
        return;
      }

      // UPDATE ONLY THE SELECTED SERVICE
      const updatedServices = services.map((item) =>
        String(item.id) === String(id)
          ? {
              ...item,
              title: title.trim(),
              category: category.trim(),
              price: price.trim(),
              availability: availability.trim(),
              mode: mode.trim(),
              description: description.trim(),
            }
          : item,
      );

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedServices));

      Alert.alert("Success", "Service updated successfully.", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      console.log("Error updating service:", error);

      Alert.alert("Error", "Unable to update service. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE SELECTED SERVICE
  const deleteService = () => {
    if (!id || !service || deleting) {
      Alert.alert("Error", "Service not found.");
      return;
    }

    Alert.alert(
      "Delete Service",
      "Are you sure you want to delete this service? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",

          onPress: async () => {
            try {
              setDeleting(true);

              const stored = await AsyncStorage.getItem(STORAGE_KEY);

              const parsed = stored ? JSON.parse(stored) : [];

              const services: Service[] = Array.isArray(parsed) ? parsed : [];

              // REMOVE ONLY THE SELECTED SERVICE
              const updatedServices = services.filter(
                (item) => String(item.id) !== String(id),
              );

              if (updatedServices.length === services.length) {
                Alert.alert("Error", "Service could not be found.");
                return;
              }

              await AsyncStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(updatedServices),
              );

              Alert.alert("Deleted", "Service deleted successfully.", [
                {
                  text: "OK",
                  onPress: () => router.back(),
                },
              ]);
            } catch (error) {
              console.log("Delete error:", error);

              Alert.alert(
                "Error",
                "Unable to delete service. Please try again.",
              );
            } finally {
              setDeleting(false);
            }
          },
        },
      ],
    );
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <StatusBar style="dark" />

        <ActivityIndicator size="large" color={NAVY} />

        <Text style={styles.loadingText}>Loading service...</Text>
      </View>
    );
  }

  // SERVICE NOT FOUND
  if (!service) {
    return (
      <View style={styles.centerContainer}>
        <StatusBar style="dark" />

        <Ionicons name="alert-circle-outline" size={55} color={NAVY} />

        <Text style={styles.notFound}>Service not found.</Text>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // MAIN SCREEN
  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={25} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Edit / Delete Service</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>Service Information</Text>

        {/* SERVICE TITLE */}
        <Text style={styles.label}>Service Title *</Text>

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
        <Text style={styles.label}>Price *</Text>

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
          placeholder="e.g. Online / On Campus / Both"
          placeholderTextColor="#858585"
          value={mode}
          onChangeText={setMode}
        />

        {/* DESCRIPTION */}
        <Text style={styles.label}>Description</Text>

        <TextInput
          style={[styles.input, styles.descriptionInput]}
          placeholder="Enter service description"
          placeholderTextColor="#858585"
          value={description}
          onChangeText={setDescription}
          multiline
          textAlignVertical="top"
        />

        {/* SAVE BUTTON */}
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.disabledButton]}
          onPress={saveChanges}
          disabled={saving || deleting}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="save-outline" size={20} color="#FFFFFF" />

              <Text style={styles.buttonText}>Save Changes</Text>
            </>
          )}
        </TouchableOpacity>

        {/* DELETE BUTTON */}
        <TouchableOpacity
          style={[styles.deleteButton, deleting && styles.disabledButton]}
          onPress={deleteService}
          disabled={saving || deleting}
          activeOpacity={0.8}
        >
          {deleting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="trash-outline" size={20} color="#FFFFFF" />

              <Text style={styles.buttonText}>Delete Service</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 20,
  },

  loadingText: {
    marginTop: 12,
    color: NAVY,
  },

  notFound: {
    fontSize: 17,
    color: NAVY,
    marginTop: 15,
  },

  header: {
    minHeight: 80,
    backgroundColor: NAVY,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 15,
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "bold",
  },

  content: {
    padding: 22,
    paddingBottom: 40,
  },

  heading: {
    fontSize: 21,
    fontWeight: "bold",
    color: NAVY,
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: NAVY,
    marginBottom: 8,
    marginTop: 14,
  },

  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: "#DCE3EA",
    borderRadius: 10,
    paddingHorizontal: 13,
    fontSize: 14,
    color: "#203956",
    backgroundColor: "#FFFFFF",
  },

  descriptionInput: {
    height: 120,
    paddingTop: 13,
  },

  saveButton: {
    minHeight: 53,
    backgroundColor: NAVY,
    borderRadius: 11,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
    marginTop: 28,
  },

  deleteButton: {
    minHeight: 53,
    backgroundColor: "#C62828",
    borderRadius: 11,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
    marginTop: 15,
  },

  backButton: {
    backgroundColor: NAVY,
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 20,
  },

  buttonText: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  disabledButton: {
    opacity: 0.6,
  },
});
