import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "@/constants/colors";
import { useAdmin } from "@/contexts/AdminContext";

const C = colors.light;

export default function AdminUserDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { platformUsers } = useAdmin();
  const [activeTab, setActiveTab] = useState<"overview" | "bookings" | "payments">("overview");
  const topPad = Platform.OS === "web" ? 20 : insets.top;

  const user = platformUsers.find((u) => u.id === id);

  if (!user) {
    return (
      <View style={[styles.container, { alignItems: "center", justifyContent: "center" }]}>
        <Text style={{ fontFamily: "Inter_400Regular", color: C.textMuted }}>User not found</Text>
      </View>
    );
  }

  const symbol = user.country === "India" ? "₹" : "A$";
  const hasFlags = user.flags.frequentCancellations || user.flags.disputesRaised > 0;

  const paidTotal = user.paymentHistory.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const refundedTotal = user.paymentHistory.filter((p) => p.status === "refunded").reduce((s, p) => s + p.amount, 0);

  const handleSuspend = () => {
    Alert.alert(
      "Suspend User",
      `Are you sure you want to suspend ${user.name}? They won't be able to make new bookings.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Suspend",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            Alert.alert("User Suspended", `${user.name} has been suspended.`);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 60 : insets.bottom + 40 }}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: topPad + 12 }]}>
          <Pressable onPress={() => { router.back(); Haptics.selectionAsync(); }} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={C.text} />
          </Pressable>
          <Text style={styles.headerTitle}>User Profile</Text>
          <Pressable style={styles.actionHeaderBtn} onPress={handleSuspend}>
            <Ionicons name="ban-outline" size={18} color="#DC2626" />
          </Pressable>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarSection}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user.name[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.userEmail}>{user.email}</Text>
              <Text style={styles.userPhone}>{user.phone}</Text>
            </View>
          </View>
          <View style={styles.userMetaRow}>
            <MetaItem icon="location-outline" label={`${user.city}, ${user.country}`} />
            <MetaItem icon="calendar-outline" label={`Joined ${user.signupDate}`} />
          </View>
          <View style={styles.userMetaRow}>
            <MetaItem icon="time-outline" label={`Active ${user.lastActive}`} />
            <MetaItem icon="phone-portrait-outline" label={user.paymentMethods.join(", ")} />
          </View>
          {hasFlags && (
            <View style={styles.flagsSection}>
              <Text style={styles.flagsTitle}>⚠️ Behavioural Flags</Text>
              {user.flags.frequentCancellations && (
                <Text style={styles.flagItem}>• Frequent session cancellations detected</Text>
              )}
              {user.flags.disputesRaised > 0 && (
                <Text style={styles.flagItem}>• {user.flags.disputesRaised} dispute(s) raised with coaches</Text>
              )}
            </View>
          )}
        </View>

        {/* Stats Strip */}
        <View style={styles.statsStrip}>
          <StatItem label="Total Sessions" value={user.totalSessions.toString()} color={C.primary} />
          <View style={styles.statDivider} />
          <StatItem label="Total Spent" value={`${symbol}${user.totalSpent.toLocaleString()}`} color="#059669" />
          <View style={styles.statDivider} />
          <StatItem label="Refunds" value={`${symbol}${refundedTotal.toLocaleString()}`} color="#DC2626" />
        </View>

        {/* Tab Nav */}
        <View style={styles.tabRow}>
          {(["overview", "bookings", "payments"] as const).map((tab) => (
            <Pressable
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => { setActiveTab(tab); Haptics.selectionAsync(); }}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Preferred Payment Methods</Text>
            {user.paymentMethods.map((method) => (
              <View key={method} style={styles.methodRow}>
                <Ionicons name="card-outline" size={18} color={C.primary} />
                <Text style={styles.methodText}>{method}</Text>
              </View>
            ))}
            <Text style={[styles.sectionTitle, { marginTop: 12 }]}>Activity Summary</Text>
            <View style={styles.activityCard}>
              <ActivityRow label="Sessions Completed" value={user.bookingHistory.filter((b) => b.status === "completed").length.toString()} />
              <ActivityRow label="Sessions Cancelled" value={user.bookingHistory.filter((b) => b.status === "cancelled").length.toString()} color="#DC2626" />
              <ActivityRow label="Failed Payments" value={user.paymentHistory.filter((p) => p.status === "failed").length.toString()} color="#CA8A04" />
              <ActivityRow label="Refunds Received" value={user.paymentHistory.filter((p) => p.status === "refunded").length.toString()} color="#DC2626" />
            </View>
            <Text style={[styles.sectionTitle, { marginTop: 12 }]}>Admin Actions</Text>
            <View style={styles.actionsCard}>
              <Pressable style={styles.actionRow} onPress={handleSuspend}>
                <Ionicons name="ban-outline" size={18} color="#DC2626" />
                <Text style={[styles.actionText, { color: "#DC2626" }]}>Suspend User</Text>
                <Ionicons name="chevron-forward" size={14} color={C.border} />
              </Pressable>
              <View style={styles.actionDivider} />
              <Pressable style={styles.actionRow} onPress={() => Alert.alert("Reset", "Password reset email sent to user.")}>
                <Ionicons name="key-outline" size={18} color="#0284C7" />
                <Text style={[styles.actionText, { color: "#0284C7" }]}>Send Password Reset</Text>
                <Ionicons name="chevron-forward" size={14} color={C.border} />
              </Pressable>
            </View>
          </View>
        )}

        {/* Bookings Tab */}
        {activeTab === "bookings" && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>{user.bookingHistory.length} Bookings</Text>
            {user.bookingHistory.map((b) => (
              <View key={b.sessionId} style={styles.bookingCard}>
                <View style={[styles.bookingStatus, {
                  backgroundColor: b.status === "completed" ? "#ECFDF5" : b.status === "cancelled" ? "#FEF2F2" : "#FEF9C3"
                }]}>
                  <Ionicons
                    name={b.status === "completed" ? "checkmark" : b.status === "cancelled" ? "close" : "alert"}
                    size={12}
                    color={b.status === "completed" ? "#059669" : b.status === "cancelled" ? "#DC2626" : "#CA8A04"}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.bookingCoach}>{b.coachName}</Text>
                  <Text style={styles.bookingMeta}>{b.specialty} · {b.date}</Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={styles.bookingAmount}>{symbol}{b.amount.toLocaleString()}</Text>
                  <Text style={[styles.bookingStatusText, {
                    color: b.status === "completed" ? "#059669" : b.status === "cancelled" ? "#DC2626" : "#CA8A04"
                  }]}>{b.status}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Payments Tab */}
        {activeTab === "payments" && (
          <View style={styles.tabContent}>
            <View style={styles.paymentSummary}>
              <Text style={styles.paymentSumLabel}>Total Paid</Text>
              <Text style={[styles.paymentSumAmount, { color: "#059669" }]}>{symbol}{paidTotal.toLocaleString()}</Text>
              <Text style={styles.paymentSumSub}>across {user.paymentHistory.filter((p) => p.status === "paid").length} transactions</Text>
            </View>
            <Text style={styles.sectionTitle}>Transaction History</Text>
            {user.paymentHistory.map((p) => (
              <View key={p.txId} style={styles.paymentRow}>
                <View style={[styles.paymentIcon, {
                  backgroundColor: p.status === "paid" ? "#ECFDF5" : p.status === "refunded" ? "#FEF9C3" : "#FEF2F2"
                }]}>
                  <Ionicons
                    name={p.status === "paid" ? "checkmark-circle" : p.status === "refunded" ? "return-down-back" : "close-circle"}
                    size={18}
                    color={p.status === "paid" ? "#059669" : p.status === "refunded" ? "#CA8A04" : "#DC2626"}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.paymentCoach}>{p.coach}</Text>
                  <Text style={styles.paymentMeta}>{p.method} · {p.date}</Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={styles.paymentAmount}>{symbol}{p.amount.toLocaleString()}</Text>
                  <Text style={[styles.paymentStatusText, {
                    color: p.status === "paid" ? "#059669" : p.status === "refunded" ? "#CA8A04" : "#DC2626"
                  }]}>{p.status}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function MetaItem({ icon, label }: { icon: string; label: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flex: 1 }}>
      <Ionicons name={icon as any} size={14} color={C.textMuted} />
      <Text style={{ fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted, flex: 1 }} numberOfLines={1}>{label}</Text>
    </View>
  );
}

function StatItem({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={{ flex: 1, alignItems: "center", gap: 4 }}>
      <Text style={{ fontSize: 18, fontFamily: "Inter_700Bold", color }}>{value}</Text>
      <Text style={{ fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted, textAlign: "center" }}>{label}</Text>
    </View>
  );
}

function ActivityRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.border }}>
      <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: C.textMuted }}>{label}</Text>
      <Text style={{ fontSize: 13, fontFamily: "Inter_700Bold", color: color || C.text }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingBottom: 16, justifyContent: "space-between" },
  backBtn: { width: 38, height: 38, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: C.text },
  actionHeaderBtn: { width: 38, height: 38, alignItems: "center", justifyContent: "center", backgroundColor: "#FEF2F2", borderRadius: 10 },
  profileCard: { marginHorizontal: 20, backgroundColor: C.backgroundCard, borderRadius: 20, padding: 20, marginBottom: 16, gap: 14, shadowColor: C.navy, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 4 },
  avatarSection: { flexDirection: "row", gap: 14, alignItems: "flex-start" },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: "#7C3AED", alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 24, fontFamily: "Inter_700Bold", color: "#fff" },
  userName: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.text },
  userEmail: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 3 },
  userPhone: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 2 },
  userMetaRow: { flexDirection: "row", gap: 12 },
  flagsSection: { backgroundColor: "#FEF3C7", borderRadius: 12, padding: 12, gap: 6 },
  flagsTitle: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#92400E" },
  flagItem: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#92400E" },
  statsStrip: { flexDirection: "row", marginHorizontal: 20, marginBottom: 16, backgroundColor: C.backgroundCard, borderRadius: 16, padding: 16 },
  statDivider: { width: 1, backgroundColor: C.border, marginHorizontal: 8 },
  tabRow: { flexDirection: "row", marginHorizontal: 20, marginBottom: 20, backgroundColor: C.backgroundSecondary, borderRadius: 12, padding: 4 },
  tab: { flex: 1, paddingVertical: 10, alignItems: "center", borderRadius: 10 },
  tabActive: { backgroundColor: C.backgroundCard },
  tabText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  tabTextActive: { color: C.text },
  tabContent: { paddingHorizontal: 20, gap: 8 },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text },
  methodRow: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.backgroundCard, borderRadius: 12, padding: 14 },
  methodText: { fontSize: 14, fontFamily: "Inter_500Medium", color: C.text },
  activityCard: { backgroundColor: C.backgroundCard, borderRadius: 14, padding: 14 },
  actionsCard: { backgroundColor: C.backgroundCard, borderRadius: 16, overflow: "hidden" },
  actionRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16 },
  actionText: { flex: 1, fontSize: 15, fontFamily: "Inter_600SemiBold" },
  actionDivider: { height: 1, backgroundColor: C.border, marginLeft: 50 },
  bookingCard: { backgroundColor: C.backgroundCard, borderRadius: 12, padding: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  bookingStatus: { width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  bookingCoach: { fontSize: 13, fontFamily: "Inter_700Bold", color: C.text },
  bookingMeta: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 2 },
  bookingAmount: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.text },
  bookingStatusText: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "capitalize", marginTop: 2 },
  paymentSummary: { backgroundColor: "#ECFDF5", borderRadius: 16, padding: 20, alignItems: "center", gap: 4, marginBottom: 8 },
  paymentSumLabel: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#059669" },
  paymentSumAmount: { fontSize: 28, fontFamily: "Inter_700Bold" },
  paymentSumSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#059669" },
  paymentRow: { backgroundColor: C.backgroundCard, borderRadius: 12, padding: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  paymentIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  paymentCoach: { fontSize: 13, fontFamily: "Inter_700Bold", color: C.text },
  paymentMeta: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 2 },
  paymentAmount: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.text },
  paymentStatusText: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "capitalize", marginTop: 2 },
});
