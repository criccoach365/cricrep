import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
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
import { useApp } from "@/contexts/AppContext";
import type { Tier } from "@/utils/pricing";

const C = colors.light;
const TIER_COLORS = ["", "#64748B", "#0284C7", "#1A6B3C", "#D4A017"];
const TIER_BG = ["", "#F8FAFC", "#E0F2FE", "#EDF7F1", "#FFF8E7"];
const TIER_LABELS = ["", "Certified", "State", "Elite", "International"];

export default function AdminCoachProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { transactions, permissions } = useAdmin();
  const { coaches } = useApp();
  const topPad = Platform.OS === "web" ? 20 : insets.top;

  const coach = coaches.find((c) => c.id === id);
  const coachTx = transactions.filter((t) => t.coachId === id && t.paymentStatus === "paid");
  const allCoachTx = transactions.filter((t) => t.coachId === id);

  if (!coach) {
    return (
      <View style={[styles.container, { alignItems: "center", justifyContent: "center" }]}>
        <Text style={{ fontFamily: "Inter_400Regular", color: C.textMuted }}>Coach not found</Text>
      </View>
    );
  }

  const totalEarnings = coachTx.reduce((s, t) => s + t.totalAmount, 0);
  const platformCut = coachTx.reduce((s, t) => s + t.platformFee, 0);
  const netRevenue = coachTx.reduce((s, t) => s + t.coachPayout, 0);
  const sessionsCompleted = coachTx.length;
  const utilizationPct = Math.min(100, Math.round((sessionsCompleted / 20) * 100));
  const revenuePerHour = sessionsCompleted > 0 ? totalEarnings / (sessionsCompleted * 1.5) : 0;
  const symbol = coach.country === "India" ? "₹" : "A$";

  const handleChangeTier = () => {
    if (!permissions.changeCoachTier) {
      Alert.alert("Access Denied", "Your role doesn't have permission to change coach tiers.");
      return;
    }
    const tiers: Tier[] = [1, 2, 3, 4];
    Alert.alert(
      "Change Coach Tier",
      `Current tier: T${coach.tier} (${TIER_LABELS[coach.tier]})\n\nSelect new tier:`,
      tiers.map((t) => ({
        text: `T${t} — ${TIER_LABELS[t]}`,
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Alert.alert("Tier Updated", `${coach.name} is now Tier ${t} — ${TIER_LABELS[t]}`);
        },
      })).concat([{ text: "Cancel", style: "cancel" } as any])
    );
  };

  const handleSuspend = () => {
    if (!permissions.suspendCoach) {
      Alert.alert("Access Denied", "Your role doesn't have permission to suspend coaches.");
      return;
    }
    Alert.alert(
      "Suspend Coach",
      `Are you sure you want to suspend ${coach.name}? They won't be able to take new bookings.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Suspend",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            Alert.alert("Coach Suspended", `${coach.name} has been suspended.`);
          },
        },
      ]
    );
  };

  const handleAdjustPayout = () => {
    if (!permissions.viewPayouts) {
      Alert.alert("Access Denied", "Your role doesn't have permission to adjust payouts.");
      return;
    }
    Alert.alert("Adjust Payout", "Manual payout adjustment is available in the Finance dashboard under Payouts.");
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
          <Text style={styles.headerTitle}>Coach Admin View</Text>
          <View style={{ width: 38 }} />
        </View>

        {/* Coach Profile Card */}
        <View style={styles.profileCard}>
          <View style={[styles.tierBanner, { backgroundColor: TIER_COLORS[coach.tier] }]}>
            <Text style={styles.tierBannerText}>T{coach.tier} — {TIER_LABELS[coach.tier]}</Text>
          </View>
          <View style={styles.profileInfo}>
            <View style={[styles.avatarBox, { backgroundColor: TIER_COLORS[coach.tier] }]}>
              <Text style={styles.avatarText}>{coach.name[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.coachName}>{coach.name}</Text>
              <Text style={styles.coachMeta}>{coach.location}, {coach.country} · {coach.experience}y exp</Text>
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={13} color="#D4A017" />
                <Text style={styles.ratingText}>{coach.rating} ({coach.reviewCount} reviews)</Text>
                <View style={[styles.availBadge, { backgroundColor: coach.isAvailable ? "#EDF7F1" : "#FEF2F2" }]}>
                  <View style={[styles.availDot, { backgroundColor: coach.isAvailable ? C.primary : C.error }]} />
                  <Text style={[styles.availText, { color: coach.isAvailable ? C.primary : C.error }]}>
                    {coach.isAvailable ? "Available" : "Unavailable"}
                  </Text>
                </View>
              </View>
            </View>
          </View>
          <View style={styles.specialtyRow}>
            {coach.specialty.map((s) => (
              <View key={s} style={styles.specialtyChip}>
                <Text style={styles.specialtyText}>{s}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Earnings Overview */}
        <Text style={styles.sectionTitle}>Earnings Overview</Text>
        <View style={styles.earningsCard}>
          <View style={styles.earningsRow}>
            <EarningItem label="Total Billed" value={`${symbol}${totalEarnings.toLocaleString()}`} color={C.text} />
            <EarningItem label="Platform Fee (20%)" value={`${symbol}${platformCut.toLocaleString()}`} color="#DC2626" />
            <EarningItem label="Coach Net" value={`${symbol}${netRevenue.toLocaleString()}`} color="#059669" />
          </View>
          <View style={styles.earningsDivider} />
          <View style={styles.earningsRow}>
            <EarningItem label="Sessions Done" value={sessionsCompleted.toString()} color={C.text} />
            <EarningItem label="Utilization" value={`${utilizationPct}%`} color={utilizationPct > 60 ? C.primary : "#92400E"} />
            <EarningItem label="Rev/Hour" value={`${symbol}${Math.round(revenuePerHour)}`} color="#0284C7" />
          </View>
        </View>

        {/* Utilization Bar */}
        <View style={styles.utilCard}>
          <View style={styles.utilHeader}>
            <Text style={styles.utilTitle}>Utilization Rate</Text>
            <Text style={[styles.utilPct, { color: utilizationPct > 60 ? C.primary : "#92400E" }]}>{utilizationPct}%</Text>
          </View>
          <View style={styles.utilBar}>
            <View style={[styles.utilFill, {
              width: `${utilizationPct}%` as any,
              backgroundColor: utilizationPct > 70 ? C.primary : utilizationPct > 40 ? "#0284C7" : "#94A3B8"
            }]} />
          </View>
          <Text style={styles.utilSub}>Based on {sessionsCompleted} of ~20 possible sessions this month</Text>
        </View>

        {/* Ratings Summary */}
        <Text style={styles.sectionTitle}>Ratings & Reviews</Text>
        <View style={styles.ratingsCard}>
          <View style={styles.ratingBig}>
            <Text style={styles.ratingBigNum}>{coach.rating}</Text>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Ionicons key={s} name={s <= Math.round(coach.rating) ? "star" : "star-outline"} size={18} color="#D4A017" />
              ))}
            </View>
            <Text style={styles.ratingBigSub}>{coach.reviewCount} reviews · {coach.totalSessions} total sessions</Text>
          </View>
          <View style={styles.certRow}>
            {coach.certifications.map((cert) => (
              <View key={cert} style={styles.certChip}>
                <Ionicons name="ribbon-outline" size={12} color="#92400E" />
                <Text style={styles.certText}>{cert}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* All Transactions */}
        <Text style={styles.sectionTitle}>Transaction History ({allCoachTx.length})</Text>
        {allCoachTx.map((tx) => (
          <View key={tx.id} style={styles.txRow}>
            <View style={[styles.txStatus, {
              backgroundColor: tx.paymentStatus === "paid" ? "#ECFDF5" : tx.paymentStatus === "refunded" ? "#FEF9C3" : "#FEF2F2"
            }]}>
              <Ionicons
                name={tx.paymentStatus === "paid" ? "checkmark" : tx.paymentStatus === "refunded" ? "return-down-back" : "close"}
                size={12}
                color={tx.paymentStatus === "paid" ? "#059669" : tx.paymentStatus === "refunded" ? "#CA8A04" : "#DC2626"}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.txUser}>{tx.userName}</Text>
              <Text style={styles.txMeta}>{tx.specialty} · {tx.paymentMethod} · {tx.timestamp.substring(0, 10)}</Text>
            </View>
            <Text style={styles.txAmount}>{symbol}{tx.totalAmount.toLocaleString()}</Text>
          </View>
        ))}

        {/* Admin Actions */}
        <Text style={styles.sectionTitle}>Admin Actions</Text>
        <View style={styles.actionsCard}>
          <Pressable style={styles.actionBtn} onPress={handleChangeTier}>
            <View style={[styles.actionIcon, { backgroundColor: "#F3E8FF" }]}>
              <MaterialCommunityIcons name="shield-star-outline" size={20} color="#7C3AED" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>Change Tier</Text>
              <Text style={styles.actionSub}>Currently T{coach.tier} — {TIER_LABELS[coach.tier]}</Text>
            </View>
            {!permissions.changeCoachTier && <Ionicons name="lock-closed" size={14} color={C.textMuted} />}
            <Ionicons name="chevron-forward" size={16} color={C.border} />
          </Pressable>
          <View style={styles.actionDivider} />
          <Pressable style={styles.actionBtn} onPress={handleAdjustPayout}>
            <View style={[styles.actionIcon, { backgroundColor: "#ECFDF5" }]}>
              <Ionicons name="wallet-outline" size={20} color="#059669" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>Adjust Payout</Text>
              <Text style={styles.actionSub}>Override pending payout amount</Text>
            </View>
            {!permissions.viewPayouts && <Ionicons name="lock-closed" size={14} color={C.textMuted} />}
            <Ionicons name="chevron-forward" size={16} color={C.border} />
          </Pressable>
          <View style={styles.actionDivider} />
          <Pressable style={styles.actionBtn} onPress={handleSuspend}>
            <View style={[styles.actionIcon, { backgroundColor: "#FEF2F2" }]}>
              <Ionicons name="ban-outline" size={20} color="#DC2626" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionTitle, { color: "#DC2626" }]}>Suspend Coach</Text>
              <Text style={styles.actionSub}>Block from taking new bookings</Text>
            </View>
            {!permissions.suspendCoach && <Ionicons name="lock-closed" size={14} color={C.textMuted} />}
            <Ionicons name="chevron-forward" size={16} color={C.border} />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function EarningItem({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={{ alignItems: "center", flex: 1 }}>
      <Text style={[styles.earningValue, { color }]}>{value}</Text>
      <Text style={styles.earningLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingBottom: 16, justifyContent: "space-between" },
  backBtn: { width: 38, height: 38, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.text },
  profileCard: { marginHorizontal: 20, marginBottom: 20, backgroundColor: C.backgroundCard, borderRadius: 20, overflow: "hidden", shadowColor: C.navy, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 4 },
  tierBanner: { paddingVertical: 8, paddingHorizontal: 16 },
  tierBannerText: { fontSize: 12, fontFamily: "Inter_700Bold", color: "#fff", textTransform: "uppercase", letterSpacing: 0.5 },
  profileInfo: { flexDirection: "row", gap: 14, padding: 16, paddingBottom: 12 },
  avatarBox: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 24, fontFamily: "Inter_700Bold", color: "#fff" },
  coachName: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.text },
  coachMeta: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 2 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6, flexWrap: "wrap" },
  ratingText: { fontSize: 12, fontFamily: "Inter_500Medium", color: C.textMuted },
  availBadge: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  availDot: { width: 6, height: 6, borderRadius: 3 },
  availText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  specialtyRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, padding: 16, paddingTop: 4 },
  specialtyChip: { backgroundColor: C.backgroundSecondary, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  specialtyText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: C.textSecondary },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text, paddingHorizontal: 20, marginBottom: 12, marginTop: 4 },
  earningsCard: { marginHorizontal: 20, backgroundColor: C.backgroundCard, borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: C.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
  earningsRow: { flexDirection: "row" },
  earningValue: { fontSize: 16, fontFamily: "Inter_700Bold" },
  earningLabel: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 4, textAlign: "center" },
  earningsDivider: { height: 1, backgroundColor: C.border, marginVertical: 12 },
  utilCard: { marginHorizontal: 20, backgroundColor: C.backgroundCard, borderRadius: 16, padding: 16, marginBottom: 20, gap: 8 },
  utilHeader: { flexDirection: "row", justifyContent: "space-between" },
  utilTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text },
  utilPct: { fontSize: 18, fontFamily: "Inter_700Bold" },
  utilBar: { height: 10, backgroundColor: C.backgroundSecondary, borderRadius: 5, overflow: "hidden" },
  utilFill: { height: "100%", borderRadius: 5 },
  utilSub: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  ratingsCard: { marginHorizontal: 20, backgroundColor: C.backgroundCard, borderRadius: 16, padding: 16, marginBottom: 20, gap: 12 },
  ratingBig: { alignItems: "center", gap: 6 },
  ratingBigNum: { fontSize: 48, fontFamily: "Inter_700Bold", color: "#D4A017" },
  stars: { flexDirection: "row", gap: 4 },
  ratingBigSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
  certRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center" },
  certChip: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#FFF8E7", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  certText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#92400E" },
  txRow: { flexDirection: "row", alignItems: "center", gap: 10, marginHorizontal: 20, backgroundColor: C.backgroundCard, borderRadius: 12, padding: 12, marginBottom: 8 },
  txStatus: { width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  txUser: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.text },
  txMeta: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 2 },
  txAmount: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.text },
  actionsCard: { marginHorizontal: 20, backgroundColor: C.backgroundCard, borderRadius: 16, overflow: "hidden", marginBottom: 20, shadowColor: C.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
  actionBtn: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16 },
  actionIcon: { width: 42, height: 42, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  actionTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text },
  actionSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 2 },
  actionDivider: { height: 1, backgroundColor: C.border, marginLeft: 70 },
});
