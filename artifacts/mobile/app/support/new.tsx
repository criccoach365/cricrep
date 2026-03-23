import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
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
import { useAdmin, type TicketCategory, type TicketPriority } from "@/contexts/AdminContext";
import { useAuth } from "@/contexts/AuthContext";

const C = colors.light;

const CATEGORIES: { key: TicketCategory; label: string; icon: string; desc: string; color: string }[] = [
  { key: "booking", label: "Booking Issue", icon: "calendar-outline", desc: "Reschedule, cancellation, or booking error", color: "#0284C7" },
  { key: "payment", label: "Payment Issue", icon: "card-outline", desc: "Charge, refund, or billing problem", color: "#059669" },
  { key: "coach_complaint", label: "Coach Complaint", icon: "person-outline", desc: "Late arrival, behaviour, or session quality", color: "#DC2626" },
  { key: "general", label: "General Query", icon: "chatbubble-outline", desc: "Account, features, or anything else", color: "#7C3AED" },
];

export default function NewTicket() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { createTicket } = useAdmin();
  const [category, setCategory] = useState<TicketCategory | null>(null);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const topPad = Platform.OS === "web" ? 20 : insets.top;
  const bottomPad = Platform.OS === "web" ? 20 : insets.bottom;

  const canSubmit = category && subject.trim().length >= 5 && description.trim().length >= 20;

  const getPriority = (cat: TicketCategory): TicketPriority => {
    if (cat === "payment") return "high";
    if (cat === "coach_complaint") return "medium";
    return "low";
  };

  const handleSubmit = async () => {
    if (!category || !user) return;
    setIsSubmitting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    await createTicket({
      userId: user.id,
      userName: user.name,
      category,
      subject: subject.trim(),
      description: description.trim(),
      status: "open",
      priority: getPriority(category),
      assignedTo: undefined,
    });

    setIsSubmitting(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      "Ticket Submitted ✓",
      "Our support team will review your request and respond within 24 hours.",
      [{ text: "OK", onPress: () => router.back() }]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: bottomPad + 40 }}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: topPad + 12 }]}>
          <Pressable onPress={() => { router.back(); Haptics.selectionAsync(); }} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={C.text} />
          </Pressable>
          <Text style={styles.headerTitle}>New Support Ticket</Text>
          <View style={{ width: 38 }} />
        </View>

        <View style={styles.content}>
          {/* Category Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>What do you need help with?</Text>
            <View style={styles.categoriesGrid}>
              {CATEGORIES.map((cat) => (
                <Pressable
                  key={cat.key}
                  style={[
                    styles.categoryCard,
                    category === cat.key && { borderColor: cat.color, backgroundColor: cat.color + "10" }
                  ]}
                  onPress={() => { setCategory(cat.key); Haptics.selectionAsync(); }}
                >
                  <View style={[styles.catIcon, { backgroundColor: cat.color + "20" }]}>
                    <Ionicons name={cat.icon as any} size={22} color={cat.color} />
                  </View>
                  <Text style={[styles.catLabel, category === cat.key && { color: cat.color }]}>{cat.label}</Text>
                  <Text style={styles.catDesc}>{cat.desc}</Text>
                  {category === cat.key && (
                    <View style={[styles.selectedCheck, { backgroundColor: cat.color }]}>
                      <Ionicons name="checkmark" size={12} color="#fff" />
                    </View>
                  )}
                </Pressable>
              ))}
            </View>
          </View>

          {/* Subject */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Subject</Text>
            <TextInput
              style={[styles.textInput, subject.length > 0 && subject.length < 5 && styles.inputError]}
              placeholder="Brief description of your issue"
              placeholderTextColor={C.textMuted}
              value={subject}
              onChangeText={setSubject}
              maxLength={100}
            />
            <Text style={styles.charCount}>{subject.length}/100</Text>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Details</Text>
            <TextInput
              style={[styles.textArea, description.length > 0 && description.length < 20 && styles.inputError]}
              placeholder="Please describe the issue in detail. Include relevant booking IDs, dates, and any error messages you saw."
              placeholderTextColor={C.textMuted}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={6}
              maxLength={1000}
              textAlignVertical="top"
            />
            <Text style={[styles.charCount, description.length < 20 && description.length > 0 && { color: "#DC2626" }]}>
              {description.length}/1000 (min. 20 characters)
            </Text>
          </View>

          {/* Priority Notice */}
          {category && (
            <View style={[styles.priorityNotice, {
              backgroundColor: category === "payment" ? "#FEF2F2" : category === "coach_complaint" ? "#FFFBEB" : "#ECFDF5"
            }]}>
              <Ionicons
                name="information-circle-outline"
                size={16}
                color={category === "payment" ? "#DC2626" : category === "coach_complaint" ? "#92400E" : "#059669"}
              />
              <Text style={[styles.priorityText, {
                color: category === "payment" ? "#DC2626" : category === "coach_complaint" ? "#92400E" : "#059669"
              }]}>
                {category === "payment"
                  ? "Payment issues are high priority. We typically respond within 4 hours."
                  : category === "coach_complaint"
                  ? "Coach complaints are reviewed within 24 hours."
                  : "General queries are usually resolved within 24–48 hours."}
              </Text>
            </View>
          )}

          {/* Submit Button */}
          <Pressable
            style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={!canSubmit || isSubmitting}
          >
            <Ionicons name="send-outline" size={18} color="#fff" />
            <Text style={styles.submitBtnText}>
              {isSubmitting ? "Submitting..." : "Submit Ticket"}
            </Text>
          </Pressable>

          <Text style={styles.footerNote}>
            You'll receive a response from our support team within 24–48 hours. Urgent payment issues are prioritised.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingBottom: 16, justifyContent: "space-between" },
  backBtn: { width: 38, height: 38, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: C.text },
  content: { paddingHorizontal: 20, gap: 24 },
  section: { gap: 12 },
  sectionLabel: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text },
  categoriesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  categoryCard: {
    width: "47%",
    backgroundColor: C.backgroundCard,
    borderRadius: 16,
    padding: 14,
    gap: 8,
    borderWidth: 2,
    borderColor: "transparent",
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
    position: "relative",
  },
  catIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  catLabel: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.text },
  catDesc: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted, lineHeight: 15 },
  selectedCheck: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  textInput: {
    backgroundColor: C.backgroundCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: C.text,
  },
  textArea: {
    backgroundColor: C.backgroundCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: C.text,
    minHeight: 130,
  },
  inputError: { borderColor: "#DC2626" },
  charCount: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted, textAlign: "right" },
  priorityNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    borderRadius: 12,
    padding: 12,
  },
  priorityText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: C.primary,
    borderRadius: 16,
    paddingVertical: 16,
  },
  submitBtnDisabled: { backgroundColor: C.border },
  submitBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  footerNote: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted, textAlign: "center", lineHeight: 18 },
});
