import { useCallback, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";

// COLORS
const NAVY = "#102F63";
const LIGHT_BLUE = "#EEF3F9";

// STORAGE KEY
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

export default function MyServicesScreen() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  // LOAD SERVICES FROM ASYNC STORAGE
  const loadServices = useCallback(async () => {
    try {
      setLoading(true);

      const savedServices = await AsyncStorage.getItem(STORAGE_KEY);

      if (savedServices) {
        const parsedServices = JSON.parse(savedServices);

        if (Array.isArray(parsedServices)) {
          setServices(parsedServices);
        } else {
          setServices([]);
        }
      } else {
        setServices([]);
      }
    } catch (error) {
      console.log("Error loading services:", error);
      Alert.alert("Error", "Unable to load your services.");
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // RELOAD WHEN SCREEN BECOMES ACTIVE
  useFocusEffect(
    useCallback(() => {
      loadServices();
    }, [loadServices]),
  );

  // OPEN SELECTED SERVICE
  const openService = (service: Service) => {
    if (!service.id) {
      Alert.alert("Error", "This service does not have a valid ID.");
      return;
    }

    router.push(
      `/edit-delete-services?id=${encodeURIComponent(String(service.id))}` as any,
    );
  };

  // ADD NEW SERVICE
  const addService = () => {
    router.push("/add-services" as any);
  };

  return (
    <View style={styles.container}>
      {/* STATUS BAR */}
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Services</Text>
      </View>

      {/* SERVICES LIST */}
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={NAVY} />
            <Text style={styles.loadingText}>Loading services...</Text>
          </View>
        ) : services.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="star-outline" size={65} color="#AAB5C1" />

            <Text style={styles.emptyTitle}>No Services Available</Text>

            <Text style={styles.emptyText}>
              You have not added any services yet. Tap the button below to add
              your first service.
            </Text>
          </View>
        ) : (
          services.map((service, index) => (
            <TouchableOpacity
              key={service.id || index.toString()}
              style={styles.serviceCard}
              activeOpacity={0.7}
              onPress={() => openService(service)}
            >
              {/* SERVICE ICON */}
              <View style={styles.serviceIcon}>
                <Ionicons name="star-outline" size={35} color={NAVY} />
              </View>

              {/* SERVICE DETAILS */}
              <View style={styles.serviceDetails}>
                <Text style={styles.serviceName}>
                  {service.title || "Untitled Service"}
                </Text>

                <Text style={styles.servicePrice}>
                  {service.price || "Price not specified"}
                </Text>

                <Text style={styles.serviceCategory}>
                  {service.category || "Uncategorized"}
                </Text>
              </View>

              <Ionicons name="chevron-forward" size={22} color={NAVY} />
            </TouchableOpacity>
          ))
        )}

        {/* ADD SERVICE BUTTON */}
        <TouchableOpacity
          style={styles.addButton}
          activeOpacity={0.8}
          onPress={addService}
        >
          <Ionicons name="add-circle-outline" size={23} color="#FFFFFF" />

          <Text style={styles.addButtonText}>Add Service</Text>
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

  header: {
    height: 105,
    backgroundColor: NAVY,
    justifyContent: "center",
    paddingHorizontal: 32,
  },

  headerTitle: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  content: {
    paddingHorizontal: 32,
    paddingTop: 35,
    paddingBottom: 30,
    flexGrow: 1,
  },

  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
  },

  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: NAVY,
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
  },

  emptyTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: NAVY,
    marginTop: 15,
  },

  emptyText: {
    fontSize: 14,
    color: "#77818C",
    textAlign: "center",
    lineHeight: 22,
    marginTop: 10,
  },

  serviceCard: {
    minHeight: 145,
    borderWidth: 1,
    borderColor: "#E0E5E8",
    borderRadius: 20,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    backgroundColor: "#FFFFFF",
  },

  serviceIcon: {
    width: 85,
    height: 105,
    borderRadius: 15,
    backgroundColor: LIGHT_BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  serviceDetails: {
    flex: 1,
    marginLeft: 18,
  },

  serviceName: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#203956",
  },

  servicePrice: {
    fontSize: 15,
    color: "#777F89",
    marginTop: 8,
  },

  serviceCategory: {
    fontSize: 12,
    color: "#929BA5",
    marginTop: 5,
  },

  addButton: {
    minHeight: 75,
    backgroundColor: NAVY,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    marginTop: 5,
  },

  addButtonText: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
});
