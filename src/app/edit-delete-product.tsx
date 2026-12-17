import { useEffect, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    BackHandler,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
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

export default function EditDeleteProductScreen() {
  const { productId } = useLocalSearchParams<{
    productId: string;
  }>();

  const [product, setProduct] = useState<Product | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState("");
  const [description, setDescription] = useState("");

  const [imageUri, setImageUri] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // GO BACK TO MY LISTINGS
  const goBack = () => {
    router.replace("/my-listings" as any);
  };

  // LOAD SELECTED PRODUCT
  useEffect(() => {
    const loadProduct = async () => {
      try {
        const storedProducts = await AsyncStorage.getItem(STORAGE_KEY);

        const products: Product[] = storedProducts
          ? JSON.parse(storedProducts)
          : [];

        const selectedProduct = products.find(
          (item) => item.id === String(productId),
        );

        if (!selectedProduct) {
          Alert.alert(
            "Product Not Found",
            "This product may have been deleted.",
            [
              {
                text: "OK",
                onPress: goBack,
              },
            ],
          );

          return;
        }

        setProduct(selectedProduct);

        // FILL ALL INPUT FIELDS
        setTitle(selectedProduct.name || "");
        setCategory(selectedProduct.category || "");
        setPrice(selectedProduct.price || "");
        setCondition(selectedProduct.condition || "");
        setDescription(selectedProduct.description || "");
        setImageUri(selectedProduct.imageUri || "");
      } catch (error) {
        console.log("Loading error:", error);

        Alert.alert("Error", "Unable to load product details.");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [productId]);

  // ANDROID HARDWARE BACK BUTTON
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        goBack();
        return true;
      },
    );

    return () => backHandler.remove();
  }, []);

  // CHANGE PRODUCT IMAGE
  const changePhoto = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow gallery access to change your product photo.",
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

  // SAVE PRODUCT CHANGES
  const handleSaveChanges = async () => {
    if (saving) return;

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
        "Please complete all product details and upload a photo.",
      );

      return;
    }

    if (!product) return;

    try {
      setSaving(true);

      const storedProducts = await AsyncStorage.getItem(STORAGE_KEY);

      const products: Product[] = storedProducts
        ? JSON.parse(storedProducts)
        : [];

      const updatedProducts = products.map((item) => {
        if (item.id === product.id) {
          return {
            ...item,
            name: title.trim(),
            category: category.trim(),
            price: price.trim(),
            condition: condition.trim(),
            description: description.trim(),
            imageUri: imageUri,
          };
        }

        return item;
      });

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProducts));

      Alert.alert(
        "Changes Saved",
        "Your product has been updated successfully.",
        [
          {
            text: "OK",
            onPress: goBack,
          },
        ],
      );
    } catch (error) {
      console.log("Saving error:", error);

      Alert.alert("Error", "Unable to save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE PRODUCT
  const handleDeleteProduct = () => {
    if (!product || saving) return;

    Alert.alert(
      "Delete Product",
      "Are you sure you want to delete this product? This action cannot be undone.",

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
              setSaving(true);

              const storedProducts = await AsyncStorage.getItem(STORAGE_KEY);

              const products: Product[] = storedProducts
                ? JSON.parse(storedProducts)
                : [];

              const updatedProducts = products.filter(
                (item) => item.id !== product.id,
              );

              await AsyncStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(updatedProducts),
              );

              Alert.alert(
                "Product Deleted",
                "Your product has been deleted successfully.",
                [
                  {
                    text: "OK",
                    onPress: goBack,
                  },
                ],
              );
            } catch (error) {
              console.log("Delete error:", error);

              Alert.alert("Error", "Unable to delete this product.");
            } finally {
              setSaving(false);
            }
          },
        },
      ],
    );
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={NAVY} />
      </View>
    );
  }

  // PRODUCT NOT FOUND
  if (!product) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.notFoundText}>Product not found.</Text>

        <TouchableOpacity onPress={goBack}>
          <Text style={styles.backText}>Back to My Listings</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={goBack}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={23} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Edit or Delete Product</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {/* PRODUCT IMAGE */}
          <TouchableOpacity
            style={styles.imageContainer}
            activeOpacity={0.85}
            onPress={changePhoto}
            disabled={saving}
          >
            {imageUri ? (
              <Image
                source={{ uri: imageUri }}
                style={styles.productImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="image-outline" size={40} color="#8B9AAF" />

                <Text style={styles.placeholderText}>No product image</Text>
              </View>
            )}

            <View style={styles.changePhotoButton}>
              <Ionicons name="camera-outline" size={17} color="#FFFFFF" />

              <Text style={styles.changePhotoText}>Change Photo</Text>
            </View>
          </TouchableOpacity>

          {/* TITLE */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Title</Text>

            <TextInput
              style={styles.input}
              placeholder="Title"
              placeholderTextColor="#999999"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          {/* CATEGORY */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Category</Text>

            <TextInput
              style={styles.input}
              placeholder="Category"
              placeholderTextColor="#999999"
              value={category}
              onChangeText={setCategory}
            />
          </View>

          {/* PRICE */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Price</Text>

            <TextInput
              style={styles.input}
              placeholder="Price"
              placeholderTextColor="#999999"
              keyboardType="decimal-pad"
              value={price}
              onChangeText={setPrice}
            />
          </View>

          {/* CONDITION */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Condition</Text>

            <TextInput
              style={styles.input}
              placeholder="Condition"
              placeholderTextColor="#999999"
              value={condition}
              onChangeText={setCondition}
            />
          </View>

          {/* DESCRIPTION */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Description</Text>

            <TextInput
              style={[styles.input, styles.descriptionInput]}
              placeholder="Description"
              placeholderTextColor="#999999"
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* DELETE BUTTON */}
          <TouchableOpacity
            style={styles.deleteButton}
            activeOpacity={0.8}
            onPress={handleDeleteProduct}
            disabled={saving}
          >
            <Text style={styles.buttonText}>Delete Product</Text>
          </TouchableOpacity>

          {/* SAVE CHANGES BUTTON */}
          <TouchableOpacity
            style={[styles.saveButton, saving && styles.disabledButton]}
            activeOpacity={0.8}
            onPress={handleSaveChanges}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Save Changes</Text>
            )}
          </TouchableOpacity>

          <View style={{ height: 25 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  keyboardContainer: {
    flex: 1,
  },

  header: {
    minHeight: 70,
    backgroundColor: NAVY,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },

  backButton: {
    width: 38,
    height: 42,
    justifyContent: "center",
    marginRight: 7,
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "bold",
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
  },

  imageContainer: {
    width: "100%",
    height: 220,
    borderRadius: 17,
    overflow: "hidden",
    backgroundColor: LIGHT_BLUE,
    marginBottom: 14,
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
    fontSize: 13,
    color: "#718096",
    marginTop: 8,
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

  inputContainer: {
    width: "100%",
    marginBottom: 14,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#183354",
    marginBottom: 7,
  },

  input: {
    width: "100%",
    minHeight: 57,
    borderWidth: 1,
    borderColor: "#DDE1E4",
    borderRadius: 13,
    paddingHorizontal: 15,
    fontSize: 14,
    color: "#222222",
    backgroundColor: "#FFFFFF",
  },

  descriptionInput: {
    height: 90,
    paddingTop: 14,
  },

  deleteButton: {
    width: "100%",
    height: 59,
    backgroundColor: "#C0392B",
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 5,
  },

  saveButton: {
    width: "100%",
    height: 59,
    backgroundColor: NAVY,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 14,
  },

  disabledButton: {
    opacity: 0.6,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  notFoundText: {
    fontSize: 16,
    color: "#34465B",
    marginBottom: 15,
  },

  backText: {
    fontSize: 15,
    color: NAVY,
    fontWeight: "bold",
  },
});
