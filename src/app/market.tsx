import { useCallback, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    Image,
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
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";

const NAVY = "#102F63";
const LIGHT_BLUE = "#EEF3F9";

const STORAGE_KEY = "studentProducts";
const OLD_STORAGE_KEYS = ["campus_products", "@campus_connect_products"];

type Product = {
  id: string | number;
  name?: string;
  title?: string;
  category?: string;
  price?: string | number;
  condition?: string;
  description?: string;
  imageUri?: string;
  imageUrl?: string;
  providerId?: string;
  providerName?: string;
};

export default function MarketScreen() {
  const { width } = useWindowDimensions();

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // LOAD PRODUCTS FROM SHARED STORAGE
  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);

      let savedProducts = await AsyncStorage.getItem(STORAGE_KEY);

      // Recover products saved using an older key.
      if (savedProducts === null) {
        for (const oldKey of OLD_STORAGE_KEYS) {
          const oldProducts = await AsyncStorage.getItem(oldKey);

          if (oldProducts !== null) {
            savedProducts = oldProducts;

            await AsyncStorage.setItem(STORAGE_KEY, oldProducts);

            break;
          }
        }
      }

      if (!savedProducts) {
        setProducts([]);
        return;
      }

      const parsedProducts = JSON.parse(savedProducts);

      if (!Array.isArray(parsedProducts)) {
        setProducts([]);
        return;
      }

      const normalizedProducts: Product[] = parsedProducts
        .filter(
          (item) =>
            item &&
            item.id !== undefined &&
            item.id !== null &&
            String(item.id).trim() !== "",
        )
        .map((item) => ({
          ...item,
          id: String(item.id),
          name: item.name || item.title || "Untitled Product",
          category: item.category || "Other",
          price: item.price ?? "Price not specified",
          imageUri: item.imageUri || item.imageUrl || "",
        }));

      setProducts(normalizedProducts);
    } catch (error) {
      console.log("Market loading error:", error);

      Alert.alert("Error", "Unable to load products. Please try again.");

      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // REFRESH WHEN MARKET SCREEN OPENS
  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [loadProducts]),
  );

  // SEARCH PRODUCTS
  const filteredProducts = products.filter((product) => {
    const query = search.trim().toLowerCase();

    if (!query) return true;

    return (
      String(product.name || "")
        .toLowerCase()
        .includes(query) ||
      String(product.category || "")
        .toLowerCase()
        .includes(query)
    );
  });

  // OPEN PRODUCT DETAILS
  const openProduct = (product: Product) => {
    const productId = String(product.id).trim();

    if (!productId) {
      Alert.alert("Error", "Product ID is missing.");
      return;
    }

    router.push({
      pathname: "/product-details",
      params: {
        productId,
      },
    });
  };

  // BOTTOM NAVIGATION
  const openHome = () => router.push("/home" as any);
  const openMarket = () => loadProducts();
  const openServices = () => router.push("/services" as any);
  const openChats = () => router.push("/chats" as any);
  const openProfile = () => router.push("/profile" as any);

  const cardWidth = (width - 44) / 2;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Marketplace</Text>

        <Text style={styles.headerSubtitle}>
          Discover products from students
        </Text>
      </View>

      {/* MAIN CONTENT */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* SEARCH */}
        <Text style={styles.searchLabel}>Search products</Text>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={20} color="#718096" />

          <TextInput
            style={styles.searchInput}
            placeholder="Search product"
            placeholderTextColor="#999999"
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            autoCorrect={false}
          />

          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={20} color="#8793A2" />
            </TouchableOpacity>
          )}
        </View>

        {/* PRODUCT COUNT */}
        {!loading && (
          <Text style={styles.productCount}>
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "product" : "products"} available
          </Text>
        )}

        {/* LOADING */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={NAVY} />

            <Text style={styles.loadingText}>Loading products...</Text>
          </View>
        ) : (
          <>
            {/* PRODUCT GRID */}
            {filteredProducts.length > 0 ? (
              <View style={styles.productGrid}>
                {filteredProducts.map((product) => (
                  <View
                    key={String(product.id)}
                    style={[styles.productCard, { width: cardWidth }]}
                  >
                    {/* PRODUCT IMAGE */}
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() => openProduct(product)}
                    >
                      <View style={styles.productImageBox}>
                        {product.imageUri ? (
                          <Image
                            source={{
                              uri: product.imageUri,
                            }}
                            style={styles.productImage}
                            resizeMode="cover"
                          />
                        ) : (
                          <Ionicons
                            name="image-outline"
                            size={38}
                            color="#A0ADBC"
                          />
                        )}
                      </View>
                    </TouchableOpacity>

                    {/* PRODUCT NAME */}
                    <Text style={styles.productName} numberOfLines={1}>
                      {product.name}
                    </Text>

                    {/* CATEGORY */}
                    <Text style={styles.productCategory} numberOfLines={1}>
                      {product.category}
                    </Text>

                    {/* PRICE */}
                    <Text style={styles.productPrice} numberOfLines={1}>
                      {String(product.price)}
                    </Text>

                    {/* VIEW DETAILS */}
                    <TouchableOpacity
                      activeOpacity={0.7}
                      style={styles.viewDetails}
                      onPress={() => openProduct(product)}
                    >
                      <Text style={styles.viewDetailsText}>View Details</Text>

                      <Ionicons name="chevron-forward" size={15} color={NAVY} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyContainer}>
                <Ionicons name="cube-outline" size={48} color="#A0ADBC" />

                <Text style={styles.emptyTitle}>
                  {search.trim()
                    ? "No matching products found"
                    : "No products available yet"}
                </Text>

                <Text style={styles.emptyDescription}>
                  {search.trim()
                    ? "Try searching with another product name or category."
                    : "Products published by students will appear here."}
                </Text>

                {search.trim().length > 0 && (
                  <TouchableOpacity
                    style={styles.clearSearchButton}
                    onPress={() => setSearch("")}
                  >
                    <Text style={styles.clearSearchText}>Clear Search</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNavigation}>
        <TouchableOpacity style={styles.navItem} onPress={openHome}>
          <Ionicons name="home-outline" size={22} color="#707782" />
          <Text style={styles.inactiveNavText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={openMarket}>
          <Ionicons name="bag" size={22} color={NAVY} />
          <Text style={styles.activeNavText}>Market</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={openServices}>
          <Ionicons name="star-outline" size={22} color="#707782" />
          <Text style={styles.inactiveNavText}>Services</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={openChats}>
          <Ionicons name="chatbubbles-outline" size={22} color="#707782" />
          <Text style={styles.inactiveNavText}>Chats</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={openProfile}>
          <Ionicons name="person-outline" size={22} color="#707782" />
          <Text style={styles.inactiveNavText}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  header: {
    minHeight: 90,
    backgroundColor: NAVY,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },

  headerTitle: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  headerSubtitle: {
    fontSize: 12,
    color: "#DCE6F3",
    marginTop: 4,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 25,
    flexGrow: 1,
  },

  searchLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#203956",
    marginBottom: 9,
  },

  searchBox: {
    height: 49,
    width: "100%",
    borderWidth: 1,
    borderColor: "#E0E5E8",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    backgroundColor: "#FFFFFF",
  },

  searchInput: {
    flex: 1,
    height: "100%",
    fontSize: 13,
    color: "#222222",
    marginLeft: 9,
  },

  productCount: {
    fontSize: 12,
    color: "#7B8490",
    marginTop: 17,
    marginBottom: 2,
  },

  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 15,
  },

  productCard: {
    borderWidth: 1,
    borderColor: "#E1E6E9",
    borderRadius: 15,
    padding: 9,
    marginBottom: 14,
    backgroundColor: "#FFFFFF",
  },

  productImageBox: {
    width: "100%",
    aspectRatio: 1.15,
    borderRadius: 10,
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
    fontSize: 14,
    fontWeight: "bold",
    color: "#203956",
    marginTop: 10,
  },

  productCategory: {
    fontSize: 11,
    color: "#8793A1",
    marginTop: 4,
  },

  productPrice: {
    fontSize: 13,
    fontWeight: "600",
    color: NAVY,
    marginTop: 6,
  },

  viewDetails: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 9,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#EEF0F2",
  },

  viewDetailsText: {
    fontSize: 11,
    fontWeight: "600",
    color: NAVY,
  },

  emptyContainer: {
    flex: 1,
    minHeight: 250,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },

  emptyTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#203956",
    marginTop: 13,
    textAlign: "center",
  },

  emptyDescription: {
    fontSize: 12,
    color: "#8793A1",
    marginTop: 7,
    textAlign: "center",
    lineHeight: 19,
  },

  clearSearchButton: {
    marginTop: 16,
    backgroundColor: NAVY,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 9,
  },

  clearSearchText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },

  loadingContainer: {
    flex: 1,
    minHeight: 220,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    color: "#8793A1",
    fontSize: 12,
    marginTop: 10,
  },

  bottomNavigation: {
    height: 62,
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
