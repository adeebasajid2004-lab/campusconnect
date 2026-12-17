import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
    Keyboard,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const categories = ["All", "Products", "Services", "Students"];

export default function SearchScreen() {
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const handleSearch = () => {
    const value = searchText.trim();

    if (!value) return;

    setRecentSearches((previous) => [
      value,
      ...previous.filter((item) => item.toLowerCase() !== value.toLowerCase()),
    ]);

    Keyboard.dismiss();
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Search</Text>

        <TouchableOpacity style={styles.settingsButton}>
          <Ionicons name="settings-outline" size={23} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* MAIN CONTENT */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* SEARCH BOX */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={22} color="#718096" />

          <TextInput
            style={styles.searchInput}
            placeholder="Search products or services"
            placeholderTextColor="#8A929D"
            value={searchText}
            onChangeText={setSearchText}
            returnKeyType="search"
            onSubmitEditing={handleSearch}
          />

          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText("")}>
              <Ionicons name="close-circle" size={21} color="#8993A0" />
            </TouchableOpacity>
          )}
        </View>

        {/* SEARCH BUTTON */}
        <TouchableOpacity
          style={styles.searchButton}
          onPress={handleSearch}
          activeOpacity={0.8}
        >
          <Ionicons name="search" size={18} color="#FFFFFF" />
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>

        {/* CATEGORIES */}
        <Text style={styles.sectionTitle}>Categories</Text>

        <View style={styles.categoryContainer}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryButton,
                selectedCategory === category && styles.activeCategory,
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === category && styles.activeCategoryText,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* RECENT SEARCHES */}
        <View style={styles.recentHeader}>
          <Text style={styles.sectionTitle}>Recent Searches</Text>

          {recentSearches.length > 0 && (
            <TouchableOpacity onPress={() => setRecentSearches([])}>
              <Text style={styles.clearText}>Clear all</Text>
            </TouchableOpacity>
          )}
        </View>

        {recentSearches.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={38} color="#B5BFCC" />

            <Text style={styles.emptyTitle}>No recent searches</Text>

            <Text style={styles.emptyText}>
              Your recent searches will appear here.
            </Text>
          </View>
        ) : (
          recentSearches.map((item, index) => (
            <TouchableOpacity
              key={`${item}-${index}`}
              style={styles.recentItem}
              onPress={() => setSearchText(item)}
            >
              <Ionicons name="time-outline" size={20} color="#718096" />

              <Text style={styles.recentText}>{item}</Text>

              <Ionicons name="arrow-up-outline" size={18} color="#718096" />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNavigation}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.replace("/home")}
        >
          <Ionicons name="home-outline" size={24} color="#102B50" />
          <Text style={styles.activeNavText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push("/market" as any)}
        >
          <Ionicons name="bag-outline" size={24} color="#78818D" />
          <Text style={styles.navText}>Market</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push("/services" as any)}
        >
          <Ionicons name="star-outline" size={24} color="#78818D" />
          <Text style={styles.navText}>Services</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push("/chats" as any)}
        >
          <Ionicons name="chatbubbles-outline" size={24} color="#78818D" />
          <Text style={styles.navText}>Chats</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push("/profile" as any)}
        >
          <Ionicons name="person-outline" size={24} color="#78818D" />
          <Text style={styles.navText}>Profile</Text>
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
    backgroundColor: "#102B50",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "bold",
  },

  settingsButton: {
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: "#29466C",
    alignItems: "center",
    justifyContent: "center",
  },

  scrollView: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 20,
  },

  searchBox: {
    minHeight: 55,
    borderWidth: 1,
    borderColor: "#D9E0E7",
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    backgroundColor: "#FFFFFF",
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#26384D",
    marginLeft: 9,
    paddingVertical: 10,
  },

  searchButton: {
    height: 43,
    backgroundColor: "#102B50",
    borderRadius: 11,
    marginTop: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },

  searchButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#26384D",
  },

  categoryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 13,
    marginBottom: 26,
  },

  categoryButton: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 22,
    backgroundColor: "#EDF2F7",
  },

  activeCategory: {
    backgroundColor: "#102B50",
  },

  categoryText: {
    fontSize: 12,
    color: "#34465C",
    fontWeight: "500",
  },

  activeCategoryText: {
    color: "#FFFFFF",
  },

  recentHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  clearText: {
    color: "#315C91",
    fontSize: 13,
    fontWeight: "600",
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 38,
  },

  emptyTitle: {
    fontSize: 15,
    color: "#35465A",
    fontWeight: "600",
    marginTop: 12,
  },

  emptyText: {
    fontSize: 12,
    color: "#8793A1",
    marginTop: 6,
    textAlign: "center",
  },

  recentItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF0F3",
    gap: 12,
  },

  recentText: {
    flex: 1,
    color: "#34465C",
    fontSize: 15,
  },

  bottomNavigation: {
    minHeight: 66,
    borderTopWidth: 1,
    borderTopColor: "#E3E6EA",
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 2,
    paddingBottom: 3,
  },

  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    paddingVertical: 5,
  },

  navText: {
    fontSize: 11,
    color: "#78818D",
  },

  activeNavText: {
    fontSize: 11,
    color: "#102B50",
    fontWeight: "bold",
  },
});
