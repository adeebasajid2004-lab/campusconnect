import { useCallback, useMemo, useState } from "react";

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
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";

const NAVY = "#102F63";
const LIGHT_BLUE = "#EEF3F9";
const STORAGE_KEY = "@campus_connect_services";

type Service = {
  id: string;
  title: string;
  category: string;
  price: string;
  availability: string;
  mode: string;
  description: string;
  providerId: string;
  providerName: string;
  department: string;
  providerImage?: string;
};

export default function ServicesScreen() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // LOAD ALL SERVICES
  const loadServices = async () => {
    try {
      setLoading(true);

      const stored = await AsyncStorage.getItem(STORAGE_KEY);

      const savedServices: Service[] = stored ? JSON.parse(stored) : [];

      setServices(Array.isArray(savedServices) ? savedServices : []);
    } catch (error) {
      console.log("Error loading services:", error);
      Alert.alert("Error", "Unable to load services.");
    } finally {
      setLoading(false);
    }
  };

  // REFRESH WHEN SCREEN OPENS
  useFocusEffect(
    useCallback(() => {
      loadServices();
    }, []),
  );

  // SEARCH FILTER
  const filteredServices = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return services;
    }

    return services.filter((service) =>
      [
        service.title,
        service.category,
        service.providerName,
        service.price,
        service.department,
        service.description,
        service.mode,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query)),
    );
  }, [services, search]);

  // OPEN SERVICE DETAILS
  const openDetails = (serviceId: string) => {
    router.push({
      pathname: "/service-details",
      params: {
        serviceId: serviceId,
      },
    } as any);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Services</Text>

        <Text style={styles.headerSubtitle}>
          Explore services offered by students
        </Text>
      </View>

      {/* MAIN CONTENT */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* SEARCH BAR */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={21} color="#8994A3" />

          <TextInput
            style={styles.searchInput}
            placeholder="Search services..."
            placeholderTextColor="#9AA3AE"
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
            autoCapitalize="none"
          />

          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")} activeOpacity={0.7}>
              <Ionicons name="close-circle" size={20} color="#8994A3" />
            </TouchableOpacity>
          )}
        </View>

        {/* SECTION TITLE */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Available Services</Text>

          {!loading && (
            <Text style={styles.serviceCount}>
              {filteredServices.length} found
            </Text>
          )}
        </View>

        {/* SERVICE LIST */}
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={NAVY} />
            <Text style={styles.loadingText}>Loading services...</Text>
          </View>
        ) : filteredServices.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons
              name={search.trim() ? "search-outline" : "star-outline"}
              size={58}
              color="#AAB5C1"
            />

            <Text style={styles.emptyTitle}>
              {search.trim() ? "No Matching Services" : "No Services Available"}
            </Text>

            <Text style={styles.emptyText}>
              {search.trim()
                ? "Try searching with another service name or category."
                : "There are no services available right now."}
            </Text>

            {search.trim().length > 0 && (
              <TouchableOpacity
                style={styles.clearButton}
                onPress={() => setSearch("")}
              >
                <Text style={styles.clearButtonText}>Clear Search</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filteredServices.map((service) => (
            <TouchableOpacity
              key={service.id}
              style={styles.serviceCard}
              activeOpacity={0.8}
              onPress={() => openDetails(service.id)}
            >
              {/* SERVICE ICON */}
              <View style={styles.serviceIcon}>
                <Ionicons name="star" size={27} color={NAVY} />
              </View>

              {/* SERVICE DETAILS */}
              <View style={styles.serviceDetails}>
                <Text style={styles.serviceName} numberOfLines={1}>
                  {service.title}
                </Text>

                <Text style={styles.servicePrice} numberOfLines={1}>
                  {service.price}
                </Text>

                <Text style={styles.category} numberOfLines={1}>
                  {service.category}
                </Text>

                <View style={styles.providerRow}>
                  <Ionicons name="person-outline" size={12} color="#929BA5" />

                  <Text style={styles.providerName} numberOfLines={1}>
                    {service.providerName}
                  </Text>
                </View>
              </View>

              {/* ARROW */}
              <Ionicons name="chevron-forward" size={21} color={NAVY} />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNavigation}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.replace("/home" as any)}
        >
          <Ionicons name="home-outline" size={21} color="#707782" />
          <Text style={styles.inactiveNavText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push("/market" as any)}
        >
          <Ionicons name="bag-outline" size={21} color="#707782" />
          <Text style={styles.inactiveNavText}>Market</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.replace("/services" as any)}
        >
          <Ionicons name="star" size={21} color={NAVY} />
          <Text style={styles.activeNavText}>Services</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push("/chats" as any)}
        >
          <Ionicons name="chatbubbles-outline" size={21} color="#707782" />
          <Text style={styles.inactiveNavText}>Chats</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push("/profile" as any)}
        >
          <Ionicons name="person-outline" size={21} color="#707782" />
          <Text style={styles.inactiveNavText}>Profile</Text>
        </TouchableOpacity>
      </View>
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
    minHeight: 105,
    backgroundColor: NAVY,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },

  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  headerSubtitle: {
    fontSize: 12,
    color: "#DCE7F5",
    marginTop: 5,
  },

  scrollView: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 15,
    paddingTop: 18,
    paddingBottom: 20,
    flexGrow: 1,
  },

  // SEARCH BAR
  searchContainer: {
    height: 47,
    borderWidth: 1,
    borderColor: "#DCE3EC",
    borderRadius: 12,
    backgroundColor: "#F7F9FC",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    marginBottom: 21,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#203956",
    marginLeft: 9,
    paddingVertical: 0,
  },

  // SECTION HEADER
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: NAVY,
  },

  serviceCount: {
    fontSize: 12,
    color: "#8994A3",
  },

  // LOADING
  center: {
    paddingVertical: 45,
    alignItems: "center",
  },

  loadingText: {
    color: NAVY,
    marginTop: 12,
    fontSize: 13,
  },

  // EMPTY STATE
  emptyContainer: {
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 55,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: NAVY,
    marginTop: 14,
    textAlign: "center",
  },

  emptyText: {
    fontSize: 13,
    color: "#77818C",
    marginTop: 8,
    textAlign: "center",
    lineHeight: 20,
  },

  clearButton: {
    backgroundColor: NAVY,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 17,
  },

  clearButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },

  // SERVICE CARD
  serviceCard: {
    minHeight: 105,
    borderWidth: 1,
    borderColor: "#E0E5E8",
    borderRadius: 13,
    padding: 11,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    backgroundColor: "#FFFFFF",
  },

  serviceIcon: {
    width: 55,
    height: 60,
    borderRadius: 11,
    backgroundColor: LIGHT_BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  serviceDetails: {
    flex: 1,
    marginLeft: 11,
    marginRight: 7,
  },

  serviceName: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#203956",
  },

  servicePrice: {
    fontSize: 13,
    color: NAVY,
    fontWeight: "600",
    marginTop: 4,
  },

  category: {
    fontSize: 11,
    color: "#77818C",
    marginTop: 3,
  },

  providerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },

  providerName: {
    fontSize: 11,
    color: "#929BA5",
    marginLeft: 4,
    flexShrink: 1,
  },

  // BOTTOM NAVIGATION
  bottomNavigation: {
    height: 60,
    borderTopWidth: 1,
    borderTopColor: "#E2E6E9",
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingHorizontal: 2,
  },

  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },

  activeNavText: {
    fontSize: 10,
    color: NAVY,
    fontWeight: "bold",
  },

  inactiveNavText: {
    fontSize: 10,
    color: "#737B85",
  },
});
