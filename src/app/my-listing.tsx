import { useCallback, useState } from "react";

import {
  BackHandler,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";

const NAVY = "#102F63";
const LIGHT_BLUE = "#EEF3F9";
const STORAGE_KEY = "studentProducts";

type Product = {
  id: string;
  name: string;
  category: string;
  price: string;
  condition: string;
  description: string;
  imageUri: string;
};

export default function MyListingsScreen() {
  const [products, setProducts] = useState<Product[]>([]);

  // LOAD PRODUCTS FROM ASYNC STORAGE
  const loadProducts = async () => {
    try {
      const savedProducts = await AsyncStorage.getItem(STORAGE_KEY);

      if (savedProducts) {
        const parsedProducts = JSON.parse(savedProducts);

        setProducts(Array.isArray(parsedProducts) ? parsedProducts : []);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.log("Error loading products:", error);
      setProducts([]);
    }
  };

  // REFRESH WHEN SCREEN BECOMES ACTIVE
  useFocusEffect(
    useCallback(() => {
      loadProducts();

      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        () => {
          router.replace("/profile" as any);
          return true;
        },
      );

      return () => backHandler.remove();
    }, []),
  );

  // BACK TO PROFILE
  const goBack = () => {
    router.replace("/profile" as any);
  };

  // OPEN ADD PRODUCT SCREEN
  const openAddProduct = () => {
    router.push("/add-product" as any);
  };

  // OPEN EDIT/DELETE SCREEN FOR SELECTED PRODUCT
  const openProduct = (product: Product) => {
    router.push({
      pathname: "/edit-delete-product" as any,
      params: {
        productId: product.id,
      },
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={goBack}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={23} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>My Listings</Text>
      </View>

      {/* MAIN CONTENT */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* PRODUCT LIST */}
        {products.length > 0 ? (
          products.map((product) => (
            <TouchableOpacity
              key={product.id}
              style={styles.productCard}
              activeOpacity={0.75}
              onPress={() => openProduct(product)}
            >
              {/* PRODUCT IMAGE */}
              <View style={styles.productImageContainer}>
                {product.imageUri ? (
                  <Image
                    source={{ uri: product.imageUri }}
                    style={styles.productImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Ionicons name="image-outline" size={30} color={NAVY} />
                  </View>
                )}
              </View>

              {/* PRODUCT DETAILS */}
              <View style={styles.productDetails}>
                <Text style={styles.productName} numberOfLines={2}>
                  {product.name}
                </Text>

                <Text style={styles.productInfo} numberOfLines={2}>
                  {product.price} · {product.condition}
                </Text>

                <Text style={styles.editHint}>Tap to edit or delete</Text>
              </View>

              {/* ARROW ICON */}
              <Ionicons name="chevron-forward" size={22} color={NAVY} />
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="cube-outline" size={55} color="#A0AEC0" />

            <Text style={styles.emptyTitle}>No Listings Yet</Text>

            <Text style={styles.emptyText}>
              You haven't uploaded any products yet. Tap the button below to add
              your first product.
            </Text>
          </View>
        )}

        {/* ADD PRODUCT BUTTON */}
        <TouchableOpacity
          style={styles.addButton}
          activeOpacity={0.8}
          onPress={openAddProduct}
        >
          <Ionicons
            name="add"
            size={22}
            color="#FFFFFF"
            style={styles.addIcon}
          />

          <Text style={styles.addButtonText}>Add Product</Text>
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
    height: 85,
    backgroundColor: NAVY,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  backButton: {
    marginRight: 13,
    padding: 4,
  },

  headerTitle: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 20,
    flexGrow: 1,
  },

  productCard: {
    minHeight: 112,
    borderWidth: 1,
    borderColor: "#DDE2E5",
    borderRadius: 17,
    padding: 11,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    backgroundColor: "#FFFFFF",
  },

  productImageContainer: {
    width: 105,
    height: 90,
    borderRadius: 13,
    overflow: "hidden",
    backgroundColor: LIGHT_BLUE,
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

  productDetails: {
    flex: 1,
    marginLeft: 15,
    justifyContent: "center",
  },

  productName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#183354",
  },

  productInfo: {
    fontSize: 13,
    color: "#737B85",
    marginTop: 7,
  },

  editHint: {
    fontSize: 11,
    color: NAVY,
    marginTop: 5,
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 55,
    paddingHorizontal: 15,
  },

  emptyTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#183354",
    marginTop: 15,
  },

  emptyText: {
    fontSize: 13,
    color: "#737B85",
    textAlign: "center",
    lineHeight: 21,
    marginTop: 8,
  },

  addButton: {
    height: 58,
    backgroundColor: NAVY,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 3,
  },

  addIcon: {
    marginRight: 5,
  },

  addButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },
});
