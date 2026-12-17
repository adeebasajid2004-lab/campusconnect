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
const BORDER = "#E1E6E9";
const WHITE = "#FFFFFF";

const PRODUCTS_KEY = "studentProducts";
const OLD_PRODUCTS_KEYS = ["campus_products", "@campus_connect_products"];

type Product = {
  id: string | number;
  title?: string;
  name?: string;
  category?: string;
  price?: string | number;
  condition?: string;
  description?: string;
  imageUri?: string;
  imageUrl?: string;
  providerId?: string;
  providerName?: string;
  providerDepartment?: string;
  providerImage?: string;
  providerImageUri?: string;
};

export default function ProductDetailsScreen() {
  const { width } = useWindowDimensions();

  const params = useLocalSearchParams<{
    productId?: string | string[];
  }>();

  const productId = Array.isArray(params.productId)
    ? params.productId[0]
    : params.productId;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [productImageError, setProductImageError] = useState(false);
  const [profileImageError, setProfileImageError] = useState(false);

  // RESPONSIVE SIZES
  const horizontalPadding = width < 350 ? 12 : width < 400 ? 15 : 18;
  const imageHeight = Math.min(Math.max(width * 0.58, 175), 260);
  const isSmall = width < 360;

  // LOAD PRODUCT
  const loadProduct = useCallback(async () => {
    try {
      setLoading(true);
      setProductImageError(false);
      setProfileImageError(false);

      if (!productId) {
        setProduct(null);
        return;
      }

      let products: Product[] = [];

      const primaryData = await AsyncStorage.getItem(PRODUCTS_KEY);

      if (primaryData) {
        const parsed = JSON.parse(primaryData);

        if (Array.isArray(parsed)) {
          products = parsed;
        }
      }

      // CHECK OLD STORAGE KEYS
      if (products.length === 0) {
        for (const oldKey of OLD_PRODUCTS_KEYS) {
          const oldData = await AsyncStorage.getItem(oldKey);

          if (!oldData) continue;

          try {
            const parsed = JSON.parse(oldData);

            if (Array.isArray(parsed) && parsed.length > 0) {
              products = parsed;

              await AsyncStorage.setItem(
                PRODUCTS_KEY,
                JSON.stringify(products),
              );

              break;
            }
          } catch (error) {
            console.log("Old product storage error:", error);
          }
        }
      }

      const selectedProduct = products.find(
        (item) => item && String(item.id) === String(productId),
      );

      setProduct(selectedProduct || null);
    } catch (error) {
      console.log("Product loading error:", error);
      setProduct(null);

      Alert.alert("Error", "Unable to load product details.");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useFocusEffect(
    useCallback(() => {
      loadProduct();
    }, [loadProduct]),
  );

  // SELLER INFORMATION
  const providerName = product?.providerName?.trim() || "Student";

  const department =
    product?.providerDepartment?.trim() || "Department not provided";

  const providerImage =
    product?.providerImage || product?.providerImageUri || undefined;

  // PRODUCT INFORMATION
  const productName = product?.title || product?.name || "Product";

  const productImage = product?.imageUri || product?.imageUrl;

  const productPrice =
    product?.price !== undefined && product?.price !== null
      ? String(product.price)
      : "Price not specified";

  // OPEN SELLER CONVERSATION
  const openConversation = () => {
    if (!product?.providerId) {
      Alert.alert(
        "Unable to Open Chat",
        "Seller student ID is not available. Please check the product information.",
      );
      return;
    }

    router.push({
      pathname: "/conversation" as any,
      params: {
        studentId: String(product.providerId),
        studentName: providerName,
        profileImage: providerImage || "",
      },
    } as any);
  };

  // OPEN SELLER PROFILE
  const openProviderProfile = () => {
    if (!product?.providerId) {
      Alert.alert(
        "Unavailable",
        "Seller profile information is not available.",
      );
      return;
    }

    router.push({
      pathname: "/profile" as any,
      params: {
        userId: String(product.providerId),
      },
    } as any);
  };

  // BOTTOM NAVIGATION
  const openHome = () => router.replace("/home" as any);
  const openMarket = () => router.replace("/market" as any);
  const openServices = () => router.replace("/services" as any);
  const openChats = () => router.replace("/chats" as any);
  const openProfile = () => router.replace("/profile" as any);

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar style="dark" />

        <ActivityIndicator size="large" color={NAVY} />

        <Text style={styles.loadingText}>Loading product details...</Text>
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar style="dark" />

        <Ionicons name="cube-outline" size={55} color="#A0ADBC" />

        <Text style={styles.errorTitle}>Product not found</Text>

        <Text style={styles.errorText}>
          This product may have been deleted or its information could not be
          loaded.
        </Text>

        <TouchableOpacity style={styles.backButton} onPress={openMarket}>
          <Text style={styles.backButtonText}>Go to Market</Text>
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
          <TouchableOpacity style={styles.backIcon} onPress={openMarket}>
            <Ionicons name="arrow-back" size={23} color={WHITE} />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Product Details</Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingHorizontal: horizontalPadding },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* 1. SELLER INFORMATION */}
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Seller Information</Text>

            <TouchableOpacity
              style={styles.providerCard}
              onPress={openProviderProfile}
              activeOpacity={0.8}
            >
              <View style={styles.profileImageContainer}>
                {providerImage && !profileImageError ? (
                  <Image
                    source={{ uri: providerImage }}
                    style={styles.profileImage}
                    resizeMode="cover"
                    onError={() => setProfileImageError(true)}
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
                  {providerName}
                </Text>

                <Text style={styles.department} numberOfLines={2}>
                  {department}
                </Text>

                <Text style={styles.viewProfile}>View Profile</Text>
              </View>

              <Ionicons name="chevron-forward" size={19} color={NAVY} />
            </TouchableOpacity>

            {/* 2. CONTACT WITH SELLER */}
            <TouchableOpacity
              style={styles.messageButton}
              activeOpacity={0.8}
              onPress={openConversation}
            >
              <Ionicons name="chatbubble-outline" size={19} color={WHITE} />

              <Text style={styles.messageButtonText}>Chat with Seller</Text>
            </TouchableOpacity>
          </View>

          {/* 3. PRODUCT INFORMATION */}
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Product Information</Text>

            {/* PRODUCT TITLE AND PRICE */}
            <View style={styles.productTitleCard}>
              <Text style={styles.productName}>{productName}</Text>

              <Text style={styles.productPrice}>{productPrice}</Text>
            </View>

            {/* PRODUCT IMAGE */}
            <View style={[styles.productImageBox, { height: imageHeight }]}>
              {productImage && !productImageError ? (
                <Image
                  source={{ uri: productImage }}
                  style={styles.productImage}
                  resizeMode="cover"
                  onError={() => setProductImageError(true)}
                />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Ionicons name="image-outline" size={43} color="#9AAABD" />

                  <Text style={styles.placeholderText}>Product photo</Text>
                </View>
              )}
            </View>

            {/* CATEGORY */}
            <InfoCard
              icon="grid-outline"
              label="Category"
              value={product.category || "Not specified"}
            />

            {/* PRICE */}
            <InfoCard icon="cash-outline" label="Price" value={productPrice} />

            {/* CONDITION */}
            <InfoCard
              icon="pricetag-outline"
              label="Condition"
              value={product.condition || "Not specified"}
            />

            {/* DESCRIPTION */}
            <View style={styles.descriptionCard}>
              <View style={styles.descriptionHeading}>
                <Ionicons name="document-text-outline" size={19} color={NAVY} />

                <Text style={styles.infoLabel}>Description</Text>
              </View>

              <Text style={styles.descriptionText}>
                {product.description || "No description provided."}
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* 4. FIXED BOTTOM NAVIGATION */}
        <View style={styles.bottomNavigation}>
          <NavItem icon="home-outline" label="Home" onPress={openHome} />

          <NavItem icon="bag" label="Market" active onPress={openMarket} />

          <NavItem
            icon="star-outline"
            label="Services"
            onPress={openServices}
          />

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
  icon: React.ComponentProps<typeof Ionicons>["name"];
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
  icon: React.ComponentProps<typeof Ionicons>["name"];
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
        style={active ? styles.activeNavText : styles.navText}
        numberOfLines={1}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// STYLES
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

  productTitleCard: {
    backgroundColor: LIGHT_BLUE,
    borderRadius: 12,
    padding: 13,
    marginBottom: 12,
  },

  productName: {
    fontSize: 19,
    fontWeight: "bold",
    color: NAVY,
    lineHeight: 26,
  },

  productPrice: {
    fontSize: 17,
    fontWeight: "700",
    color: "#34465B",
    marginTop: 6,
  },

  productImageBox: {
    width: "100%",
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: LIGHT_BLUE,
    marginBottom: 12,
  },

  productImage: {
    width: "100%",
    height: "100%",
  },

  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  placeholderText: {
    color: "#34465B",
    fontSize: 13,
    marginTop: 8,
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

  navText: {
    fontSize: 10,
    color: "#707782",
  },

  activeNavText: {
    fontSize: 10,
    color: NAVY,
    fontWeight: "bold",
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
