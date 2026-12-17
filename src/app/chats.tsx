import { useCallback, useState } from "react";

import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";

const NAVY = "#102F63";
const LIGHT_BLUE = "#EEF3F9";
const WHITE = "#FFFFFF";
const TEXT = "#18345C";
const GREY = "#7B8491";
const BORDER = "#E1E6EB";

const CHAT_STORAGE_KEY = "campusConnectChats";

type Message = {
  text?: string;
  senderId?: string;
  createdAt?: string | number;
};

type Chat = {
  studentId: string;
  studentName: string;
  profileImage?: string | null;
  lastMessage?: string;
  updatedAt?: string | number;
  messages?: Message[];
};

export default function ChatsScreen() {
  const { width } = useWindowDimensions();

  const [chats, setChats] = useState<Chat[]>([]);
  const [search, setSearch] = useState("");

  const isSmall = width < 360;

  // Load conversations from AsyncStorage
  const loadChats = useCallback(async () => {
    try {
      const storedChats = await AsyncStorage.getItem(CHAT_STORAGE_KEY);

      if (!storedChats) {
        setChats([]);
        return;
      }

      const parsedChats: Chat[] = JSON.parse(storedChats);

      const validChats = parsedChats
        .filter(
          (chat) =>
            chat.studentId &&
            chat.studentName &&
            ((chat.messages && chat.messages.length > 0) ||
              (chat.lastMessage && chat.lastMessage.trim().length > 0)),
        )
        .map((chat) => {
          const messages = chat.messages || [];
          const last = messages[messages.length - 1];

          return {
            ...chat,
            lastMessage: last?.text || chat.lastMessage || "",
          };
        })
        .sort((a, b) => {
          const dateA = new Date(a.updatedAt || 0).getTime();
          const dateB = new Date(b.updatedAt || 0).getTime();

          return dateB - dateA;
        });

      setChats(validChats);
    } catch (error) {
      console.log("Error loading chats:", error);
      setChats([]);
    }
  }, []);

  // Refresh whenever Chats screen becomes active
  useFocusEffect(
    useCallback(() => {
      loadChats();
    }, [loadChats]),
  );

  // Search student conversations
  const filteredChats = chats.filter((chat) =>
    chat.studentName.toLowerCase().includes(search.trim().toLowerCase()),
  );

  // Open selected student's conversation
  const openConversation = (student: Chat) => {
    const studentId = encodeURIComponent(student.studentId);
    const studentName = encodeURIComponent(student.studentName);
    const profileImage = encodeURIComponent(student.profileImage || "");

    router.push(
      `/conversation?studentId=${studentId}&studentName=${studentName}&profileImage=${profileImage}` as any,
    );
  };

  // Bottom navigation
  const navigate = (screen: string) => {
    router.replace(screen as any);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <StatusBar style="light" />

      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, isSmall && styles.smallTitle]}>
            Chats
          </Text>
        </View>

        {/* MAIN CONTENT */}
        <View style={styles.content}>
          {/* SEARCH LABEL */}
          <Text style={styles.searchLabel}>Search chats</Text>

          {/* SEARCH INPUT */}
          <View style={styles.searchContainer}>
            <Ionicons name="search-outline" size={21} color={GREY} />

            <TextInput
              style={styles.searchInput}
              placeholder="Search chats"
              placeholderTextColor="#999999"
              value={search}
              onChangeText={setSearch}
              returnKeyType="search"
            />

            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch("")}>
                <Ionicons name="close-circle" size={20} color={GREY} />
              </TouchableOpacity>
            )}
          </View>

          {/* STUDENT CONVERSATIONS */}
          <ScrollView
            style={styles.chatList}
            contentContainerStyle={styles.chatListContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {filteredChats.map((student) => (
              <TouchableOpacity
                key={student.studentId}
                style={[
                  styles.chatCard,
                  {
                    minHeight: isSmall ? 88 : 100,
                    padding: isSmall ? 12 : 14,
                  },
                ]}
                activeOpacity={0.75}
                onPress={() => openConversation(student)}
              >
                {/* PROFILE IMAGE */}
                <View style={styles.imageContainer}>
                  {student.profileImage ? (
                    <Image
                      source={{
                        uri: student.profileImage,
                      }}
                      style={styles.profileImage}
                    />
                  ) : (
                    <View style={styles.imagePlaceholder}>
                      <Ionicons name="person" size={35} color={NAVY} />
                    </View>
                  )}
                </View>

                {/* STUDENT NAME AND LAST MESSAGE */}
                <View style={styles.studentDetails}>
                  <Text style={styles.studentName} numberOfLines={1}>
                    {student.studentName}
                  </Text>

                  <Text style={styles.lastMessage} numberOfLines={1}>
                    {student.lastMessage || "No messages yet"}
                  </Text>
                </View>

                {/* ARROW ICON */}
                <Ionicons name="chevron-forward" size={19} color="#A0A7B0" />
              </TouchableOpacity>
            ))}

            {/* NO CONVERSATIONS */}
            {chats.length === 0 && (
              <View style={styles.emptyContainer}>
                <Ionicons
                  name="chatbubbles-outline"
                  size={55}
                  color="#B5C3D5"
                />

                <Text style={styles.emptyTitle}>No Conversations Yet</Text>

                <Text style={styles.emptyDescription}>
                  Your student conversations will appear here.
                </Text>
              </View>
            )}

            {/* NO SEARCH RESULTS */}
            {chats.length > 0 && filteredChats.length === 0 && (
              <View style={styles.emptyContainer}>
                <Ionicons name="search-outline" size={45} color="#B5C3D5" />

                <Text style={styles.emptyTitle}>No Students Found</Text>

                <Text style={styles.emptyDescription}>
                  Try searching with another student name.
                </Text>
              </View>
            )}
          </ScrollView>
        </View>

        {/* BOTTOM NAVIGATION */}
        <View style={styles.bottomNav}>
          {/* HOME */}
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => navigate("/home")}
          >
            <Ionicons name="home-outline" size={22} color={GREY} />

            <Text style={styles.navText}>Home</Text>
          </TouchableOpacity>

          {/* MARKET */}
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => navigate("/market")}
          >
            <Ionicons name="bag-outline" size={22} color={GREY} />

            <Text style={styles.navText}>Market</Text>
          </TouchableOpacity>

          {/* SERVICES */}
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => navigate("/services")}
          >
            <Ionicons name="star-outline" size={22} color={GREY} />

            <Text style={styles.navText}>Services</Text>
          </TouchableOpacity>

          {/* CHATS */}
          <TouchableOpacity style={styles.navItem}>
            <Ionicons name="chatbubbles" size={22} color={NAVY} />

            <Text style={styles.activeNavText}>Chats</Text>
          </TouchableOpacity>

          {/* PROFILE */}
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => navigate("/profile")}
          >
            <Ionicons name="person-outline" size={22} color={GREY} />

            <Text style={styles.navText}>Profile</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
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

  // HEADER
  header: {
    height: 96,
    backgroundColor: NAVY,
    justifyContent: "center",
    paddingHorizontal: 22,
  },

  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: WHITE,
  },

  smallTitle: {
    fontSize: 25,
  },

  // CONTENT
  content: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 28,
  },

  // SEARCH
  searchLabel: {
    fontSize: 17,
    fontWeight: "600",
    color: TEXT,
    marginBottom: 10,
  },

  searchContainer: {
    height: 58,
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: 22,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 17,
    backgroundColor: WHITE,
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: TEXT,
    paddingVertical: 8,
  },

  // CHAT LIST
  chatList: {
    flex: 1,
    marginTop: 20,
  },

  chatListContent: {
    paddingBottom: 15,
    flexGrow: 1,
  },

  // CHAT CARD
  chatCard: {
    width: "100%",
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: 23,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
    backgroundColor: WHITE,
  },

  // PROFILE IMAGE
  imageContainer: {
    width: 76,
    height: 76,
    borderRadius: 17,
    overflow: "hidden",
    backgroundColor: LIGHT_BLUE,
  },

  profileImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },

  imagePlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  // STUDENT DETAILS
  studentDetails: {
    flex: 1,
    marginLeft: 15,
    marginRight: 5,
    justifyContent: "center",
  },

  studentName: {
    fontSize: 17,
    fontWeight: "bold",
    color: TEXT,
    marginBottom: 7,
  },

  lastMessage: {
    fontSize: 15,
    color: GREY,
  },

  // EMPTY STATE
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 75,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: TEXT,
    marginTop: 15,
  },

  emptyDescription: {
    fontSize: 14,
    color: GREY,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 21,
  },

  // BOTTOM NAVIGATION
  bottomNav: {
    height: 68,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: WHITE,
    paddingHorizontal: 3,
  },

  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },

  navText: {
    fontSize: 12,
    color: TEXT,
  },

  activeNavText: {
    fontSize: 12,
    fontWeight: "bold",
    color: NAVY,
  },
});
