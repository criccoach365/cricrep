import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "@/constants/colors";
import { useAdmin, type TicketStatus } from "@/contexts/AdminContext";

const C = colors.light;

const STATUS_OPTIONS: { key: TicketStatus; label: string; color: string }[] = [
  { key: "open", label: "Open", color: "#DC2626" },
  { key: "in_progress", label: "In Progress", color: "#0284C7" },
  { key: "waiting_user", label: "Waiting for User", color: "#CA8A04" },
  { key: "resolved", label: "Resolved", color: "#059669" },
  { key: "closed", label: "Closed", color: C.textMuted },
];

const QUICK_REPLIES = [
  "Thank you for reaching out. We're looking into this.",
  "We've escalated this to our payments team.",
  "We've issued a full refund to your original payment method.",
  "Could you please provide more details about the issue?",
  "This issue has been resolved. Please let us know if you need further help.",
];

export default function AdminTicketDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { tickets, addTicketMessage, updateTicketStatus } = useAdmin();
  const [replyText, setReplyText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [showStatusPicker, setShowStatusPicker] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const topPad = Platform.OS === "web" ? 20 : insets.top;
  const bottomPad = Platform.OS === "web" ? 20 : insets.bottom;

  const ticket = tickets.find((t) => t.id === id);

  if (!ticket) {
    return (
      <View style={[styles.container, { alignItems: "center", justifyContent: "center" }]}>
        <Text style={{ fontFamily: "Inter_400Regular", color: C.textMuted }}>Ticket not found</Text>
      </View>
    );
  }

  const CATEGORY_ICONS: Record<string, string> = {
    booking: "calendar-outline",
    payment: "card-outline",
    coach_complaint: "person-outline",
    general: "chatbubble-outline",
  };

  const STATUS_COLORS: Record<TicketStatus, string> = {
    open: "#DC2626",
    in_progress: "#0284C7",
    waiting_user: "#CA8A04",
    resolved: "#059669",
    closed: C.textMuted,
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) return;
    setIsSending(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await addTicketMessage(ticket.id, {
      from: "admin",
      text: replyText.trim(),
      authorName: "Admin",
    });
    setReplyText("");
    setIsSending(false);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 300);
  };

  const handleStatusChange = async (status: TicketStatus) => {
    await updateTicketStatus(ticket.id, status);
    setShowStatusPicker(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleAssign = () => {
    Alert.alert("Assign Ticket", "Assign to:", [
      { text: "Myself (Admin)", onPress: () => updateTicketStatus(ticket.id, ticket.status, "Admin") },
      { text: "Employee", onPress: () => updateTicketStatus(ticket.id, ticket.status, "Employee") },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <Pressable onPress={() => { router.back(); Haptics.selectionAsync(); }} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </Pressable>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.ticketId}>#{ticket.id.toUpperCase()}</Text>
          <Text style={styles.headerSub}>{ticket.userName} · {ticket.category.replace("_", " ")}</Text>
        </View>
        <Pressable
          style={[styles.statusBtn, { backgroundColor: STATUS_COLORS[ticket.status] + "20" }]}
          onPress={() => { setShowStatusPicker(!showStatusPicker); Haptics.selectionAsync(); }}
        >
          <Text style={[styles.statusBtnText, { color: STATUS_COLORS[ticket.status] }]}>
            {STATUS_OPTIONS.find((s) => s.key === ticket.status)?.label}
          </Text>
          <Ionicons name="chevron-down" size={12} color={STATUS_COLORS[ticket.status]} />
        </Pressable>
      </View>

      {/* Status Picker Dropdown */}
      {showStatusPicker && (
        <View style={styles.statusPicker}>
          {STATUS_OPTIONS.map((s) => (
            <Pressable
              key={s.key}
              style={[styles.statusOption, ticket.status === s.key && { backgroundColor: s.color + "15" }]}
              onPress={() => handleStatusChange(s.key)}
            >
              <View style={[styles.statusDot, { backgroundColor: s.color }]} />
              <Text style={[styles.statusOptionText, ticket.status === s.key && { color: s.color }]}>{s.label}</Text>
              {ticket.status === s.key && <Ionicons name="checkmark" size={14} color={s.color} />}
            </Pressable>
          ))}
        </View>
      )}

      {/* Ticket Info */}
      <View style={styles.ticketInfo}>
        <Text style={styles.ticketSubject}>{ticket.subject}</Text>
        <Text style={styles.ticketDesc}>{ticket.description}</Text>
        <View style={styles.ticketMeta}>
          <View style={styles.metaChip}>
            <Ionicons name={CATEGORY_ICONS[ticket.category] as any} size={11} color="#7C3AED" />
            <Text style={styles.metaChipText}>{ticket.category.replace("_", " ")}</Text>
          </View>
          <View style={[styles.metaChip, { backgroundColor: ticket.priority === "high" ? "#FEF2F2" : ticket.priority === "medium" ? "#FEF9C3" : "#ECFDF5" }]}>
            <Text style={[styles.metaChipText, { color: ticket.priority === "high" ? "#DC2626" : ticket.priority === "medium" ? "#CA8A04" : "#059669" }]}>
              {ticket.priority} priority
            </Text>
          </View>
          {ticket.assignedTo ? (
            <View style={styles.metaChip}>
              <Ionicons name="person-outline" size={11} color={C.textMuted} />
              <Text style={styles.metaChipText}>{ticket.assignedTo}</Text>
            </View>
          ) : (
            <Pressable style={[styles.metaChip, { borderColor: C.primary, borderWidth: 1 }]} onPress={handleAssign}>
              <Ionicons name="person-add-outline" size={11} color={C.primary} />
              <Text style={[styles.metaChipText, { color: C.primary }]}>Assign</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollRef}
        style={styles.messageList}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        showsVerticalScrollIndicator={false}
      >
        {ticket.messages.map((msg, i) => (
          <View key={i} style={[styles.messageBubble, msg.from === "admin" ? styles.adminBubble : styles.userBubble]}>
            <Text style={[styles.messageAuthor, msg.from === "admin" ? styles.adminAuthor : styles.userAuthor]}>
              {msg.authorName}
            </Text>
            <Text style={[styles.messageText, msg.from === "admin" ? styles.adminText : styles.userText]}>
              {msg.text}
            </Text>
            <Text style={[styles.messageTime, msg.from === "admin" ? { color: "rgba(255,255,255,0.6)" } : { color: C.textMuted }]}>
              {msg.timestamp.substring(0, 16).replace("T", " ")}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Quick Replies */}
      {showQuickReplies && (
        <View style={styles.quickRepliesPanel}>
          <Text style={styles.quickRepliesTitle}>Quick Replies</Text>
          {QUICK_REPLIES.map((qr, i) => (
            <Pressable
              key={i}
              style={styles.quickReply}
              onPress={() => {
                setReplyText(qr);
                setShowQuickReplies(false);
                Haptics.selectionAsync();
              }}
            >
              <Text style={styles.quickReplyText} numberOfLines={1}>{qr}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {/* Reply Input */}
      <View style={[styles.replyBar, { paddingBottom: bottomPad + 8 }]}>
        <Pressable
          style={styles.quickBtn}
          onPress={() => { setShowQuickReplies(!showQuickReplies); Haptics.selectionAsync(); }}
        >
          <Ionicons name="flash-outline" size={20} color={C.primary} />
        </Pressable>
        <TextInput
          style={styles.replyInput}
          placeholder="Type a reply..."
          placeholderTextColor={C.textMuted}
          value={replyText}
          onChangeText={setReplyText}
          multiline
          maxLength={500}
        />
        <Pressable
          style={[styles.sendBtn, (!replyText.trim() || isSending) && styles.sendBtnDisabled]}
          onPress={handleSendReply}
          disabled={!replyText.trim() || isSending}
        >
          <Ionicons name="send" size={18} color="#fff" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 10,
    backgroundColor: C.backgroundCard,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  backBtn: { width: 38, height: 38, alignItems: "center", justifyContent: "center" },
  ticketId: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.text },
  headerSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted, textTransform: "capitalize" },
  statusBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  statusBtnText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  statusPicker: {
    backgroundColor: C.backgroundCard,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    paddingVertical: 4,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statusOption: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 20, paddingVertical: 12 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusOptionText: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium", color: C.text },
  ticketInfo: {
    backgroundColor: C.backgroundCard,
    padding: 16,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  ticketSubject: { fontSize: 16, fontFamily: "Inter_700Bold", color: C.text },
  ticketDesc: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textSecondary, lineHeight: 19 },
  ticketMeta: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F3E8FF",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  metaChipText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: "#7C3AED", textTransform: "capitalize" },
  messageList: { flex: 1 },
  messageBubble: { maxWidth: "85%", borderRadius: 16, padding: 12, gap: 4 },
  userBubble: { backgroundColor: C.backgroundSecondary, alignSelf: "flex-start", borderBottomLeftRadius: 4 },
  adminBubble: { backgroundColor: C.primary, alignSelf: "flex-end", borderBottomRightRadius: 4 },
  messageAuthor: { fontSize: 11, fontFamily: "Inter_700Bold" },
  userAuthor: { color: C.textMuted },
  adminAuthor: { color: "rgba(255,255,255,0.7)" },
  messageText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
  userText: { color: C.text },
  adminText: { color: "#fff" },
  messageTime: { fontSize: 10, fontFamily: "Inter_400Regular", marginTop: 2 },
  quickRepliesPanel: {
    backgroundColor: C.backgroundCard,
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    gap: 6,
  },
  quickRepliesTitle: { fontSize: 12, fontFamily: "Inter_700Bold", color: C.textMuted, marginBottom: 4 },
  quickReply: {
    backgroundColor: C.backgroundSecondary,
    borderRadius: 10,
    padding: 10,
  },
  quickReplyText: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.text },
  replyBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    backgroundColor: C.backgroundCard,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  quickBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  replyInput: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: C.backgroundSecondary,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.text,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: { backgroundColor: C.border },
});
