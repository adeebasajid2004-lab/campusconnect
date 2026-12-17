import { useState } from "react";

import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";

const NAVY = "#102F63";
const LIGHT_BLUE = "#EEF3F9";

type Product = {
  id: string;
  name: string;
  price: string;
  imageUrl?: string;
};

type Service = {
  id: string;
  title: string;
  providerName: string;
};

export default function HomeScreen() {
  const [products] = useState<Product[]>([]);
  const [services] = useState<Service[]>([]);

  // Navigation
  const openMarket = () => router.push("/market" as any);
  const openServices = () => router.push("/services" as any);
  const openSearch = () => router.push("/search" as any);
  const openAlerts = () => router.push("/notifications" as any);
  const openChats = () => router.push("/chats" as any);
  const openProfile = () => router.push("/profile" as any);
  const openHome = () => router.replace("/home" as any);

  return (
    <View style={styles.container}>
      {/* STATUS BAR */}
      <StatusBar style="light" />

      {/* NAVY BLUE HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Connect Your Campus</Text>
      </View>

      {/* MAIN CONTENT */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* SEARCH CAMPUS */}
        <TouchableOpacity
          style={styles.searchBox}
          activeOpacity={0.8}
          onPress={openSearch}
        >
          <Ionicons name="search-outline" size={20} color="#718096" />

          <Text style={styles.searchPlaceholder}>Search campus</Text>

          <Ionicons name="arrow-forward" size={17} color="#8793A2" />
        </TouchableOpacity>

        {/* QUICK ACTIONS */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.actionItem} onPress={openMarket}>
            <View style={styles.actionIcon}>
              <Ionicons name="bag-outline" size={23} color={NAVY} />
            </View>
            <Text style={styles.actionText}>Market</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionItem} onPress={openServices}>
            <View style={styles.actionIcon}>
              <Ionicons name="star-outline" size={23} color={NAVY} />
            </View>
            <Text style={styles.actionText}>Services</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionItem} onPress={openSearch}>
            <View style={styles.actionIcon}>
              <Ionicons name="search-outline" size={23} color={NAVY} />
            </View>
            <Text style={styles.actionText}>Search</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionItem} onPress={openAlerts}>
            <View style={styles.actionIcon}>
              <Ionicons name="notifications-outline" size={23} color={NAVY} />
            </View>
            <Text style={styles.actionText}>Alerts</Text>
          </TouchableOpacity>
        </View>

        {/* RECENT PRODUCTS */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Products</Text>

          <TouchableOpacity onPress={openMarket} activeOpacity={0.7}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>

        {products.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="cube-outline" size={25} color="#A0ADBC" />
            <Text style={styles.emptyText}>No products available yet</Text>
          </View>
        ) : (
          <View style={styles.productGrid}>
            {products.map((product) => (
              <TouchableOpacity
                key={product.id}
                style={styles.productCard}
                onPress={openMarket}
              >
                <View style={styles.productImageBox}>
                  {product.imageUrl ? (
                    <Image
                      source={{ uri: product.imageUrl }}
                      style={styles.productImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <Ionicons name="cube-outline" size={30} color="#718096" />
                  )}
                </View>

                <Text style={styles.productName} numberOfLines={1}>
                  {product.name}
                </Text>

                <Text style={styles.productPrice}>{product.price}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* SKILLS AND SERVICES */}
        <View style={styles.serviceSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Skills & Services</Text>

            <TouchableOpacity onPress={openServices} activeOpacity={0.7}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>

          {services.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="star-outline" size={25} color="#A0ADBC" />
              <Text style={styles.emptyText}>No services available yet</Text>
            </View>
          ) : (
            services.map((service) => (
              <TouchableOpacity
                key={service.id}
                style={styles.serviceCard}
                onPress={openServices}
              >
                <View style={styles.serviceIconBox}>
                  <Ionicons name="star-outline" size={21} color={NAVY} />
                </View>

                <View style={styles.serviceDetails}>
                  <Text style={styles.serviceTitle}>{service.title}</Text>

                  <Text style={styles.providerName}>
                    {service.providerName}
                  </Text>
                </View>

                <Ionicons name="chevron-forward" size={18} color={NAVY} />
              </TouchableOpacity>
            ))
          )}
        </View>

        <View style={{ height: 10 }} />
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNavigation}>
        <TouchableOpacity style={styles.navItem} onPress={openHome}>
          <Ionicons name="home" size={21} color={NAVY} />
          <Text style={styles.activeNavText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={openMarket}>
          <Ionicons name="bag-outline" size={21} color="#707782" />
          <Text style={styles.inactiveNavText}>Market</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={openServices}>
          <Ionicons name="star-outline" size={21} color="#707782" />
          <Text style={styles.inactiveNavText}>Services</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={openChats}>
          <Ionicons name="chatbubbles-outline" size={21} color="#707782" />
          <Text style={styles.inactiveNavText}>Chats</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={openProfile}>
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
    height: 85,
    backgroundColor: NAVY,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 17,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 15,
    paddingTop: 14,
    paddingBottom: 12,
  },

  searchBox: {
    height: 46,
    borderWidth: 1,
    borderColor: "#E0E5E8",
    borderRadius: 11,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
  },

  searchPlaceholder: {
    flex: 1,
    fontSize: 13,
    color: "#858585",
    marginLeft: 9,
  },

  quickActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 17,
    marginBottom: 19,
  },

  actionItem: {
    alignItems: "center",
    justifyContent: "center",
    width: "23%",
  },

  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 13,
    backgroundColor: LIGHT_BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  actionText: {
    fontSize: 11,
    color: "#34465B",
    marginTop: 5,
    fontWeight: "500",
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 9,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#203956",
  },

  seeAll: {
    fontSize: 11,
    color: NAVY,
    fontWeight: "600",
  },

  emptyBox: {
    minHeight: 70,
    borderWidth: 1,
    borderColor: "#E7EBEF",
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FAFBFC",
    gap: 4,
  },

  emptyText: {
    fontSize: 11,
    color: "#8793A1",
  },

  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  productCard: {
    width: "48%",
    borderWidth: 1,
    borderColor: "#E1E6E9",
    borderRadius: 11,
    padding: 8,
    marginBottom: 9,
    backgroundColor: "#FFFFFF",
  },

  productImageBox: {
    height: 90,
    width: "100%",
    borderRadius: 8,
    backgroundColor: LIGHT_BLUE,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  productImage: {
    width: "100%",
    height: "100%",
  },

  productName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#203956",
    marginTop: 6,
  },

  productPrice: {
    fontSize: 11,
    color: "#777F89",
    marginTop: 3,
  },

  serviceSection: {
    marginTop: 17,
  },

  serviceCard: {
    minHeight: 62,
    borderWidth: 1,
    borderColor: "#E1E6E9",
    borderRadius: 11,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 7,
    marginTop: 8,
    backgroundColor: "#FFFFFF",
  },

  serviceIconBox: {
    width: 39,
    height: 39,
    borderRadius: 10,
    backgroundColor: LIGHT_BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  serviceDetails: {
    flex: 1,
    marginLeft: 10,
  },

  serviceTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#203956",
  },

  providerName: {
    fontSize: 11,
    color: "#777F89",
    marginTop: 3,
  },

  bottomNavigation: {
    height: 55,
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
    paddingVertical: 4,
    gap: 2,
  },

  activeNavText: {
    fontSize: 9,
    color: NAVY,
    fontWeight: "600",
  },

  inactiveNavText: {
    fontSize: 9,
    color: "#737B85",
  },
});
