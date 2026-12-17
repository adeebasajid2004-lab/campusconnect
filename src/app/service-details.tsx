import { useCallback, useState } from "react";

import {
  ActivityIndicator,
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
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";

const NAVY = "#102F63";
const LIGHT_BLUE = "#EEF3F9";
const WHITE = "#FFFFFF";
const BORDER = "#E1E6E9";

const STORAGE_KEY = "@campus_connect_services";

type Service = {
  id: string | number;
  title: string;
  category: string;
  price: string;
  availability: string;
  mode: string;
  description: string;
  providerId?: string;
  providerName?: string;
  department?: string;
  providerImage?: string | null;
};

export default function ServiceDetailsScreen() {
  const { width } = useWindowDimensions();

  const params = useLocalSearchParams<{
    serviceId?: string | string[];
  }>();

  const serviceId = Array.isArray(params.serviceId)
    ? params.serviceId[0]
    : params.serviceId;

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  // RESPONSIVE SIZES
  const horizontalPadding = width < 350 ? 12 : width < 400 ? 15 : 18;

  const isSmall = width < 360;

  // LOAD SERVICE
  const loadService = useCallback(async () => {
    try {
      setLoading(true);
      setImageError(false);

      if (!serviceId) {
        setService(null);
        return;
      }

      const storedServices = await AsyncStorage.getItem(STORAGE_KEY);

      const services: Service[] = storedServices
        ? JSON.parse(storedServices)
        : [];

      const selectedService = Array.isArray(services)
        ? services.find((item) => String(item.id) === String(serviceId))
        : undefined;

      setService(selectedService || null);
    } catch (error) {
      console.log("Service loading error:", error);

      setService(null);

      Alert.alert("Error", "Unable to load service details.");
    } finally {
      setLoading(false);
    }
  }, [serviceId]);

  // RELOAD WHEN SCREEN OPENS
  useFocusEffect(
    useCallback(() => {
      loadService();
    }, [loadService]),
  );

  // MESSAGE SERVICE PROVIDER
  const messageProvider = () => {
    if (!service?.providerId) {
      Alert.alert(
        "Unable to Open Chat",
        "The service provider's student ID is not available. Please check the service information.",
      );
      return;
    }

    router.push({
      pathname: "/conversation" as any,
      params: {
        studentId: String(service.providerId),
        studentName: service.providerName?.trim() || "Student",
        profileImage: service.providerImage || "",
      },
    } as any);
  };

  // OPEN PROVIDER PROFILE
  const openProviderProfile = () => {
    if (!service?.providerId) {
      Alert.alert(
        "Unavailable",
        "Provider profile information is not available.",
      );
      return;
    }

    router.push({
      pathname: "/profile" as any,
      params: {
        userId: String(service.providerId),
      },
    } as any);
  };

  // BOTTOM NAVIGATION
  const openHome = () => router.replace("/home" as any);
  const openMarket = () => router.replace("/market" as any);
  const openServices = () => router.replace("/services" as any);
  const openChats = () => router.replace("/chats" as any);
  const openProfile = () => router.replace("/profile" as any);

  // LOADING
  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar style="dark" />

        <ActivityIndicator size="large" color={NAVY} />

        <Text style={styles.loadingText}>Loading service details...</Text>
      </SafeAreaView>
    );
  }

  // SERVICE NOT FOUND
  if (!service) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar style="dark" />

        <Ionicons name="alert-circle-outline" size={55} color={NAVY} />

        <Text style={styles.errorTitle}>Service Not Found</Text>

        <Text style={styles.errorText}>Service details are not available.</Text>

        <TouchableOpacity style={styles.backButton} onPress={openServices}>
          <Text style={styles.backButtonText}>Go to Services</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <StatusBar style="light" />

      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backIcon} onPress={openServices}>
            <Ionicons name="arrow-back" size={23} color={WHITE} />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Service Details</Text>
        </View>

        {/* MAIN CONTENT */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingHorizontal: horizontalPadding },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* 1. SERVICE PROVIDER */}
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Service Provider</Text>

            <TouchableOpacity
              style={styles.providerCard}
              activeOpacity={0.8}
              onPress={openProviderProfile}
            >
              <View style={styles.profileImageContainer}>
                {service.providerImage && !imageError ? (
                  <Image
                    source={{
                      uri: service.providerImage,
                    }}
                    style={styles.profileImage}
                    resizeMode="cover"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <Ionicons
                    name="person"
                    size={isSmall ? 32 : 38}
                    color={NAVY}
                  />
                )}
              </View>

              <View style={styles.providerDetails}>
                <Text style={styles.providerName} numberOfLines={1}>
                  {service.providerName?.trim() || "Student"}
                </Text>

                <Text style={styles.department} numberOfLines={2}>
                  {service.department || "Department not specified"}
                </Text>

                <Text style={styles.viewProfile}>View Profile</Text>
              </View>

              <Ionicons name="chevron-forward" size={19} color={NAVY} />
            </TouchableOpacity>

            {/* 2. MESSAGE PROVIDER */}
            <TouchableOpacity
              style={styles.messageButton}
              activeOpacity={0.8}
              onPress={messageProvider}
            >
              <Ionicons name="chatbubble-outline" size={19} color={WHITE} />

              <Text style={styles.messageButtonText}>Message Provider</Text>
            </TouchableOpacity>
          </View>

          {/* 3. SERVICE INFORMATION */}
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Service Information</Text>

            {/* SERVICE TITLE AND PRICE */}
            <View style={styles.serviceTitleCard}>
              <Text style={styles.serviceName}>
                {service.title || "Service"}
              </Text>

              <Text style={styles.price}>
                {service.price || "Price not specified"}
              </Text>
            </View>

            {/* CATEGORY */}
            <InfoCard
              icon="grid-outline"
              label="Category"
              value={service.category || "Not specified"}
            />

            {/* PRICE */}
            <InfoCard
              icon="cash-outline"
              label="Price"
              value={service.price || "Not specified"}
            />

            {/* AVAILABILITY */}
            <InfoCard
              icon="calendar-outline"
              label="Availability"
              value={service.availability || "Not specified"}
            />

            {/* SERVICE MODE */}
            <InfoCard
              icon="laptop-outline"
              label="Service Mode"
              value={service.mode || "Not specified"}
            />

            {/* DESCRIPTION */}
            <View style={styles.descriptionCard}>
              <View style={styles.descriptionHeading}>
                <Ionicons name="document-text-outline" size={19} color={NAVY} />

                <Text style={styles.infoLabel}>Description</Text>
              </View>

              <Text style={styles.descriptionText}>
                {service.description || "No description provided."}
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* 4. FIXED BOTTOM NAVIGATION */}
        <View style={styles.bottomNavigation}>
          <NavItem icon="home-outline" label="Home" onPress={openHome} />

          <NavItem icon="bag-outline" label="Market" onPress={openMarket} />

          <NavItem icon="star" label="Services" active onPress={openServices} />

          <NavItem
            icon="chatbubbles-outline"
            label="Chats"
            onPress={openChats}
          />

          <NavItem
            icon="person-outline"
            label="Profile"
            onPress={openProfile}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

// REUSABLE INFORMATION CARD
function InfoCard({
  icon,
  label,
  value,
}: {
  icon: "grid-outline" | "cash-outline" | "calendar-outline" | "laptop-outline";
  label: string;
  value: string;
}) {
  return (
    <View style={styles.infoCard}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={19} color={NAVY} />
      </View>

      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>

        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

// REUSABLE NAVIGATION ITEM
function NavItem({
  icon,
  label,
  active,
  onPress,
}: {
  icon:
    | "home-outline"
    | "bag-outline"
    | "star"
    | "chatbubbles-outline"
    | "person-outline";
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.navItem}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Ionicons name={icon} size={21} color={active ? NAVY : "#707782"} />

      <Text
        style={active ? styles.activeNavText : styles.inactiveNavText}
        numberOfLines={1}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// RESPONSIVE STYLES
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: NAVY,
  },

  container: {
    flex: 1,
    backgroundColor: WHITE,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: WHITE,
    padding: 20,
  },

  loadingText: {
    marginTop: 12,
    color: NAVY,
    fontSize: 14,
  },

  header: {
    minHeight: 60,
    backgroundColor: NAVY,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
  },

  backIcon: {
    padding: 7,
    marginRight: 9,
  },

  headerTitle: {
    color: WHITE,
    fontSize: 19,
    fontWeight: "bold",
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingTop: 17,
    paddingBottom: 20,
  },

  section: {
    marginBottom: 20,
  },

  sectionHeading: {
    fontSize: 16,
    fontWeight: "bold",
    color: NAVY,
    marginBottom: 11,
  },

  providerCard: {
    width: "100%",
    minHeight: 82,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 12,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: WHITE,
  },

  profileImageContainer: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: LIGHT_BLUE,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },

  profileImage: {
    width: "100%",
    height: "100%",
  },

  providerDetails: {
    flex: 1,
    minWidth: 0,
    marginLeft: 11,
  },

  providerName: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#203956",
  },

  department: {
    fontSize: 12,
    color: "#77818C",
    marginTop: 4,
  },

  viewProfile: {
    fontSize: 11,
    color: NAVY,
    fontWeight: "600",
    marginTop: 4,
  },

  messageButton: {
    width: "100%",
    minHeight: 46,
    backgroundColor: NAVY,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 11,
  },

  messageButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: WHITE,
  },

  serviceTitleCard: {
    backgroundColor: LIGHT_BLUE,
    borderRadius: 12,
    padding: 13,
    marginBottom: 12,
  },

  serviceName: {
    fontSize: 19,
    fontWeight: "bold",
    color: NAVY,
    lineHeight: 26,
  },

  price: {
    fontSize: 17,
    fontWeight: "700",
    color: "#34465B",
    marginTop: 6,
  },

  infoCard: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E7EBEF",
    borderRadius: 10,
    padding: 10,
    marginBottom: 9,
    backgroundColor: WHITE,
  },

  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: LIGHT_BLUE,
    justifyContent: "center",
    alignItems: "center",
  },

  infoContent: {
    flex: 1,
    minWidth: 0,
    marginLeft: 11,
  },

  infoLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#8994A3",
    marginBottom: 4,
  },

  infoValue: {
    fontSize: 14,
    color: "#203956",
    fontWeight: "600",
    flexShrink: 1,
  },

  descriptionCard: {
    borderWidth: 1,
    borderColor: "#E7EBEF",
    borderRadius: 10,
    padding: 12,
  },

  descriptionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  descriptionText: {
    fontSize: 13,
    color: "#596575",
    lineHeight: 21,
    marginTop: 9,
  },

  bottomNavigation: {
    minHeight: 60,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: WHITE,
    paddingHorizontal: 2,
    paddingVertical: 5,
  },

  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    minWidth: 0,
  },

  activeNavText: {
    fontSize: 10,
    color: NAVY,
    fontWeight: "bold",
  },

  inactiveNavText: {
    fontSize: 10,
    color: "#707782",
  },

  errorTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: NAVY,
    marginTop: 15,
  },

  errorText: {
    fontSize: 13,
    color: "#777F89",
    textAlign: "center",
    lineHeight: 20,
    marginTop: 8,
  },

  backButton: {
    backgroundColor: NAVY,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 20,
  },

  backButtonText: {
    color: WHITE,
    fontWeight: "bold",
  },
});
