import { useCallback, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    useWindowDimensions,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { router, useFocusEffect, useLocalSearchParams } from "expo-router";

import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";

// COLORS
const NAVY = "#102F63";
const LIGHT_BLUE = "#EEF3F9";
const WHITE = "#FFFFFF";
const TEXT = "#18345C";
const GREY = "#7B8491";
const BORDER = "#E1E6EB";

// STORAGE KEYS
const CHAT_STORAGE_KEY = "campusConnectChats";
const PROFILE_KEY = "studentProfile";

// MESSAGE TYPE
type Message = {
  id: string;
  text: string;
  senderId: string;
  createdAt: string;
};

// CHAT TYPE
type Chat = {
  studentId: string;
  studentName: string;
  profileImage?: string | null;
  lastMessage?: string;
  updatedAt?: string;
  messages: Message[];
};

// PROFILE TYPE
type Profile = {
  fullName?: string;
  studentName?: string;
  studentId?: string;
  registrationNumber?: string;
  profileImage?: string | null;
};

export default function ConversationScreen() {
  const { width } = useWindowDimensions();

  // RECEIVE STUDENT INFORMATION
  // Supports both studentId and userId parameters.

  const params = useLocalSearchParams<{
    studentId?: string | string[];
    studentName?: string | string[];
    profileImage?: string | string[];

    userId?: string | string[];
    userName?: string | string[];
  }>();

  const getParam = (value?: string | string[]): string => {
    return Array.isArray(value) ? value[0] || "" : value || "";
  };

  const otherStudentId = getParam(params.studentId) || getParam(params.userId);

  const otherStudentName =
    getParam(params.studentName) || getParam(params.userName) || "Student";

  const otherStudentImage = getParam(params.profileImage);

  // STATES
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageText, setMessageText] = useState("");

  const [currentUserId, setCurrentUserId] = useState("currentStudent");

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const isSmall = width < 360;

  // LOAD LOGGED-IN STUDENT PROFILE
  const loadCurrentProfile = async (): Promise<Profile> => {
    const [
      storedProfile,
      storedStudentName,
      storedStudentId,
      registrationNumber,
      storedProfileImage,
    ] = await Promise.all([
      AsyncStorage.getItem(PROFILE_KEY),
      AsyncStorage.getItem("studentName"),
      AsyncStorage.getItem("studentId"),
      AsyncStorage.getItem("registrationNumber"),
      AsyncStorage.getItem("profileImage"),
    ]);

    let profile: Profile = {};

    if (storedProfile) {
      try {
        profile = JSON.parse(storedProfile);
      } catch {
        profile = {};
      }
    }

    const userName =
      profile.fullName?.trim() ||
      profile.studentName?.trim() ||
      storedStudentName?.trim() ||
      "Student";

    const userId =
      profile.studentId ||
      profile.registrationNumber ||
      storedStudentId ||
      registrationNumber ||
      "currentStudent";

    const userImage = profile.profileImage || storedProfileImage || "";

    const finalProfile: Profile = {
      ...profile,
      fullName: userName,
      studentId: String(userId),
      profileImage: userImage,
    };

    setCurrentUserId(String(userId));

    return finalProfile;
  };

  // LOAD CONVERSATION
  const loadConversation = useCallback(async () => {
    try {
      setLoading(true);

      if (!otherStudentId) {
        setMessages([]);
        return;
      }

      await loadCurrentProfile();

      const storedChats = await AsyncStorage.getItem(CHAT_STORAGE_KEY);

      if (!storedChats) {
        setMessages([]);
        return;
      }

      const parsedChats: Chat[] = JSON.parse(storedChats);

      if (!Array.isArray(parsedChats)) {
        setMessages([]);
        return;
      }

      const selectedChat = parsedChats.find(
        (chat) => String(chat.studentId) === String(otherStudentId),
      );

      if (selectedChat) {
        setMessages(
          Array.isArray(selectedChat.messages) ? selectedChat.messages : [],
        );
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.log("Conversation loading error:", error);

      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [otherStudentId]);

  // RELOAD WHEN SCREEN BECOMES ACTIVE
  useFocusEffect(
    useCallback(() => {
      loadConversation();
    }, [loadConversation]),
  );

  // SEND MESSAGE
  const sendMessage = async () => {
    const trimmedMessage = messageText.trim();

    // DO NOT SEND EMPTY MESSAGES
    if (!trimmedMessage || sending) {
      return;
    }

    if (!otherStudentId) {
      Alert.alert("Error", "Student information is missing.");
      return;
    }

    try {
      setSending(true);

      const profile = await loadCurrentProfile();

      const newMessage: Message = {
        id: `${Date.now()}-${Math.random()}`,
        text: trimmedMessage,
        senderId: String(profile.studentId),
        createdAt: new Date().toISOString(),
      };

      // LOAD EXISTING CHATS
      const storedChats = await AsyncStorage.getItem(CHAT_STORAGE_KEY);

      let chats: Chat[] = storedChats ? JSON.parse(storedChats) : [];

      if (!Array.isArray(chats)) {
        chats = [];
      }

      // FIND SELECTED STUDENT CHAT
      const chatIndex = chats.findIndex(
        (chat) => String(chat.studentId) === String(otherStudentId),
      );

      const existingMessages =
        chatIndex !== -1 && Array.isArray(chats[chatIndex].messages)
          ? chats[chatIndex].messages
          : [];

      // UPDATE CHAT
      const updatedChat: Chat = {
        studentId: String(otherStudentId),

        studentName:
          otherStudentName ||
          (chatIndex !== -1 ? chats[chatIndex].studentName : "Student"),

        profileImage:
          otherStudentImage ||
          (chatIndex !== -1 ? chats[chatIndex].profileImage : null) ||
          null,

        messages: [...existingMessages, newMessage],

        lastMessage: trimmedMessage,
        updatedAt: newMessage.createdAt,
      };

      if (chatIndex !== -1) {
        chats[chatIndex] = updatedChat;
      } else {
        chats.push(updatedChat);
      }

      // SAVE CHAT
      await AsyncStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chats));

      // UPDATE MESSAGES
      setMessages(updatedChat.messages);

      // CLEAR INPUT
      setMessageText("");
    } catch (error) {
      console.log("Message sending error:", error);

      Alert.alert("Error", "Unable to send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  // FORMAT MESSAGE TIME
  const formatMessageTime = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return parsedDate.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // RENDER MESSAGE
  const renderMessage = ({ item }: { item: Message }) => {
    const isMine = String(item.senderId) === String(currentUserId);

    return (
      <View
        style={[
          styles.messageRow,
          isMine ? styles.myMessageRow : styles.otherMessageRow,
        ]}
      >
        <View
          style={[
            styles.messageBubble,
            isMine ? styles.myMessageBubble : styles.otherMessageBubble,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isMine ? styles.myMessageText : styles.otherMessageText,
            ]}
          >
            {item.text}
          </Text>

          <Text
            style={[
              styles.messageTime,
              isMine ? styles.myMessageTime : styles.otherMessageTime,
            ]}
          >
            {formatMessageTime(item.createdAt)}
          </Text>
        </View>
      </View>
    );
  };

  // EMPTY CONVERSATION
  const EmptyConversation = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="chatbubble-ellipses-outline" size={50} color="#B5C3D5" />

      <Text style={styles.emptyTitle}>Start a Conversation</Text>

      <Text style={styles.emptyDescription}>
        Send your first message to {otherStudentName}.
      </Text>
    </View>
  );

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top", "left", "right", "bottom"]}
    >
      <StatusBar style="light" />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={23} color={WHITE} />
          </TouchableOpacity>

          {/* STUDENT PROFILE IMAGE */}
          <View style={styles.headerImage}>
            {otherStudentImage ? (
              <Image
                source={{ uri: otherStudentImage }}
                style={styles.profileImage}
                resizeMode="cover"
              />
            ) : (
              <Ionicons name="person" size={24} color={NAVY} />
            )}
          </View>

          {/* STUDENT NAME */}
          <View style={styles.headerDetails}>
            <Text
              style={[styles.headerTitle, isSmall && styles.smallTitle]}
              numberOfLines={1}
            >
              {otherStudentName}
            </Text>

            <Text style={styles.headerSubtitle}>Campus Connect Student</Text>
          </View>
        </View>

        {/* MESSAGES AREA */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={NAVY} />

            <Text style={styles.loadingText}>Loading conversation...</Text>
          </View>
        ) : (
          <FlatList
            style={styles.messageList}
            contentContainerStyle={styles.messageContent}
            // INVERTED LIST REMOVES THE NEED FOR REF
            // NEWEST MESSAGE IS AUTOMATICALLY AT BOTTOM
            inverted
            data={[...messages].reverse()}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={EmptyConversation}
          />
        )}

        {/* MESSAGE INPUT AREA */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Type a message</Text>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.messageInput}
              placeholder="Type a message"
              placeholderTextColor="#999999"
              value={messageText}
              onChangeText={setMessageText}
              multiline
              maxLength={2000}
              textAlignVertical="center"
              editable={!loading && !sending}
            />
          </View>

          {/* SEND BUTTON */}
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!messageText.trim() || sending || loading) &&
                styles.disabledButton,
            ]}
            onPress={sendMessage}
            activeOpacity={0.8}
            disabled={!messageText.trim() || sending || loading}
          >
            {sending ? (
              <ActivityIndicator color={WHITE} />
            ) : (
              <>
                <Ionicons name="send" size={18} color={WHITE} />

                <Text style={styles.sendButtonText}>Send</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
    minHeight: 76,
    backgroundColor: NAVY,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },

  backButton: {
    padding: 7,
    marginRight: 7,
  },

  headerImage: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: LIGHT_BLUE,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  profileImage: {
    width: "100%",
    height: "100%",
  },

  headerDetails: {
    flex: 1,
    marginLeft: 12,
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: WHITE,
  },

  smallTitle: {
    fontSize: 16,
  },

  headerSubtitle: {
    fontSize: 11,
    color: "#D5E0EF",
    marginTop: 3,
  },

  // MESSAGE LIST
  messageList: {
    flex: 1,
    backgroundColor: WHITE,
  },

  messageContent: {
    flexGrow: 1,
    paddingHorizontal: 15,
    paddingTop: 20,
    paddingBottom: 20,
  },

  // MESSAGE ROWS
  messageRow: {
    width: "100%",
    flexDirection: "row",
    marginBottom: 17,
  },

  myMessageRow: {
    justifyContent: "flex-end",
  },

  otherMessageRow: {
    justifyContent: "flex-start",
  },

  // MESSAGE BUBBLES
  messageBubble: {
    maxWidth: "82%",
    minWidth: 85,
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 20,
  },

  myMessageBubble: {
    backgroundColor: NAVY,
    borderBottomRightRadius: 6,
  },

  otherMessageBubble: {
    backgroundColor: LIGHT_BLUE,
    borderBottomLeftRadius: 6,
  },

  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },

  myMessageText: {
    color: WHITE,
  },

  otherMessageText: {
    color: TEXT,
  },

  messageTime: {
    fontSize: 9,
    marginTop: 5,
    textAlign: "right",
  },

  myMessageTime: {
    color: "#D5E0EF",
  },

  otherMessageTime: {
    color: GREY,
  },

  // EMPTY STATE
  emptyContainer: {
    flex: 1,
    minHeight: 300,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
    paddingVertical: 50,
  },

  emptyTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: TEXT,
    marginTop: 15,
  },

  emptyDescription: {
    fontSize: 14,
    color: GREY,
    textAlign: "center",
    lineHeight: 22,
    marginTop: 8,
  },

  // LOADING
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: WHITE,
  },

  loadingText: {
    color: GREY,
    marginTop: 12,
    fontSize: 13,
  },

  // INPUT SECTION
  inputSection: {
    backgroundColor: WHITE,
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },

  inputLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: TEXT,
    marginBottom: 8,
  },

  inputContainer: {
    minHeight: 55,
    maxHeight: 110,
    borderWidth: 1.3,
    borderColor: BORDER,
    borderRadius: 17,
    backgroundColor: WHITE,
    justifyContent: "center",
  },

  messageInput: {
    minHeight: 52,
    maxHeight: 105,
    paddingHorizontal: 15,
    paddingVertical: 11,
    fontSize: 15,
    color: TEXT,
  },

  // SEND BUTTON
  sendButton: {
    minHeight: 54,
    backgroundColor: NAVY,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 9,
    marginTop: 11,
  },

  disabledButton: {
    opacity: 0.55,
  },

  sendButtonText: {
    fontSize: 17,
    fontWeight: "bold",
    color: WHITE,
  },
});
