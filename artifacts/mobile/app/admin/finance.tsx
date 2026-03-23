import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "@/constants/colors";
import { useAdmin, type PayoutStatus } from "@/contexts/AdminContext";

const C = colors.light;

type PeriodFilter = "today" | "week" | "month" | "all";
type CountryFilter = "All" | "India" | "Australia";

const PERIOD_OPTIONS: { key: PeriodFilter; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
  { key: "all", label: "All Time" },
];

function isInPeriod(timestamp: string, period: PeriodFilter): boolean {
  const date = new Date(timestamp);
  const today = new Date("2026-03-22");
  if (period === "today") return date.toDateString() === today.toDateString();
  if (period === "week") {
    const weekAgo = new Date(today); weekAgo.setDate(weekAgo.getDate() - 7);
    return date >= weekAgo;
  }
  if (period === "month") {
    return date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
  }
  return true;
}

export default function FinanceDashboard() {
  const insets = useSafeAreaInsets();
  const { transactions, payouts, processCoachPayout } = useAdmin();
  const [period, setPeriod] = useState<PeriodFilter>("month");
  const [country, setCountry] = useState<CountryFilter>("All");
  const [activeTab, setActiveTab] = useState<"overview" | "transactions" | "payouts">("overview");
  const topPad = Platform.OS === "web" ? 20 : insets.top;

  const filteredTx = useMemo(() =>
    transactions.filter((t) =>
      isInPeriod(t.timestamp, period) &&
      (country === "All" || t.country === country)
    ), [transactions, period, country]
  );

  const paidTx = filteredTx.filter((t) => t.paymentStatus === "paid");
  const refundedTx = filteredTx.filter((t) => t.paymentStatus === "refunded");
  const failedTx = filteredTx.filter((t) => t.paymentStatus === "failed");

  const totalRevenue = paidTx.reduce((s, t) => s + t.totalAmount, 0);
  const platformProfit = paidTx.reduce((s, t) => s + t.platformFee, 0);
  const coachPayouts = paidTx.reduce((s, t) => s + t.coachPayout, 0);
  const totalRefunds = refundedTx.reduce((s, t) => s + t.totalAmount, 0);

  const indiaTx = paidTx.filter((t) => t.country === "India");
  const ausTx = paidTx.filter((t) => t.country === "Australia");
  const indiaRevenue = indiaTx.reduce((s, t) => s + t.totalAmount, 0);
  const ausRevenue = ausTx.reduce((s, t) => s + t.totalAmount, 0);

  const tierRevenue = [1, 2, 3, 4].map((tier) => ({
    tier,
    revenue: paidTx.filter((t) => t.coachTier === tier).reduce((s, t) => s + t.totalAmount, 0),
    count: paidTx.filter((t) => t.coachTier === tier).length,
  }));

  const filteredPayouts = payouts.filter((p) => country === "All" || p.country === country);
  const pendingPayouts = filteredPayouts.filter((p) => p.payoutStatus === "pending");
  const processedPayouts = filteredPayouts.filter((p) => p.payoutStatus === "processed");
  const totalPending = pendingPayouts.reduce((s, p) => s + p.netPayout, 0);
  const totalProcessed = processedPayouts.reduce((s, p) => s + p.netPayout, 0);

  const TIER_COLORS = ["", "#64748B", "#0284C7", "#1A6B3C", "#D4A017"];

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
          <Text style={styles.headerTitle}>Finance Dashboard</Text>
          <View style={{ width: 38 }} />
        </View>

        {/* Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {PERIOD_OPTIONS.map((p) => (
            <Pressable
              key={p.key}
              style={[styles.filterChip, period === p.key && styles.filterChipActive]}
              onPress={() => { setPeriod(p.key); Haptics.selectionAsync(); }}
            >
              <Text style={[styles.filterChipText, period === p.key && styles.filterChipTextActive]}>{p.label}</Text>
            </Pressable>
          ))}
          <View style={styles.filterDivider} />
          {(["All", "India", "Australia"] as CountryFilter[]).map((c) => (
            <Pressable
              key={c}
              style={[styles.filterChip, country === c && { ...styles.filterChipActive, borderColor: "#0284C7" }]}
              onPress={() => { setCountry(c); Haptics.selectionAsync(); }}
            >
              <Text style={[styles.filterChipText, country === c && { ...styles.filterChipTextActive, color: "#0284C7" }]}>
                {c === "All" ? "🌍 All" : c === "India" ? "🇮🇳 India" : "🇦🇺 Australia"}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Tab Nav */}
        <View style={styles.tabRow}>
          {(["overview", "transactions", "payouts"] as const).map((tab) => (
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
            {/* Revenue Summary */}
            <View style={styles.revenueCard}>
              <Text style={styles.revenueLabel}>Total Revenue</Text>
              <Text style={styles.revenueAmount}>
                {country === "Australia" ? `A$${totalRevenue.toFixed(2)}` : `₹${totalRevenue.toLocaleString("en-IN")}`}
              </Text>
              <View style={styles.revenueBreakdown}>
                <BreakdownRow label="Platform Commission (20%)" value={platformProfit} country={country} color="#059669" />
                <BreakdownRow label="Coach Payouts (80%)" value={coachPayouts} country={country} color="#0284C7" />
                <BreakdownRow label="Refunds" value={-totalRefunds} country={country} color="#DC2626" />
              </View>
            </View>

            {/* Summary Cards */}
            <View style={styles.summaryGrid}>
              <SummaryCard icon="receipt-outline" label="Transactions" value={paidTx.length.toString()} sub={`${refundedTx.length} refunded, ${failedTx.length} failed`} color="#059669" bg="#ECFDF5" />
              <SummaryCard icon="trending-up" label="Commission Earned" value={country === "Australia" ? `A$${platformProfit.toFixed(0)}` : `₹${platformProfit.toLocaleString("en-IN")}`} sub="20% of gross" color="#7C3AED" bg="#F3E8FF" />
            </View>

            {/* Revenue by Country */}
            {country === "All" && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Revenue by Country</Text>
                <View style={styles.countryRow}>
                  <View style={[styles.countryCard, { backgroundColor: "#FFF8E7" }]}>
                    <Text style={styles.countryFlag}>🇮🇳</Text>
                    <Text style={styles.countryName}>India</Text>
                    <Text style={[styles.countryAmount, { color: "#92400E" }]}>₹{indiaRevenue.toLocaleString("en-IN")}</Text>
                    <Text style={styles.countryCount}>{indiaTx.length} sessions</Text>
                  </View>
                  <View style={[styles.countryCard, { backgroundColor: "#EFF6FF" }]}>
                    <Text style={styles.countryFlag}>🇦🇺</Text>
                    <Text style={styles.countryName}>Australia</Text>
                    <Text style={[styles.countryAmount, { color: "#1D4ED8" }]}>A${ausRevenue.toFixed(2)}</Text>
                    <Text style={styles.countryCount}>{ausTx.length} sessions</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Revenue by Tier */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Revenue by Coach Tier</Text>
              {tierRevenue.map((t) => (
                <View key={t.tier} style={styles.tierRow}>
                  <View style={[styles.tierBadge, { backgroundColor: TIER_COLORS[t.tier] + "20" }]}>
                    <Text style={[styles.tierBadgeText, { color: TIER_COLORS[t.tier] }]}>T{t.tier}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 4 }}>
                    <View style={styles.tierBar}>
                      <View style={[styles.tierBarFill, {
                        backgroundColor: TIER_COLORS[t.tier],
                        width: totalRevenue > 0 ? `${(t.revenue / totalRevenue) * 100}%` as any : "0%",
                      }]} />
                    </View>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={styles.tierAmount}>{country === "Australia" ? `A$${t.revenue.toFixed(0)}` : `₹${t.revenue.toLocaleString("en-IN")}`}</Text>
                    <Text style={styles.tierCount}>{t.count} sessions</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Transactions Tab */}
        {activeTab === "transactions" && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>{filteredTx.length} Transactions</Text>
            {filteredTx.map((tx) => (
              <View key={tx.id} style={styles.txCard}>
                <View style={styles.txCardHeader}>
                  <View style={[styles.txStatusDot, {
                    backgroundColor: tx.paymentStatus === "paid" ? "#059669" : tx.paymentStatus === "refunded" ? "#CA8A04" : "#DC2626"
                  }]} />
                  <Text style={styles.txBookingId}>#{tx.bookingId}</Text>
                  <Text style={styles.txTime}>{tx.timestamp.substring(11, 16)}</Text>
                  <View style={{ flex: 1 }} />
                  <Text style={styles.txCardAmount}>{tx.country === "India" ? "₹" : "A$"}{tx.totalAmount.toLocaleString()}</Text>
                </View>
                <View style={styles.txCardBody}>
                  <Text style={styles.txUser}>{tx.userName}</Text>
                  <Ionicons name="arrow-forward" size={12} color={C.textMuted} />
                  <Text style={styles.txCoach}>{tx.coachName}</Text>
                </View>
                <View style={styles.txCardFooter}>
                  <View style={styles.txChip}><Text style={styles.txChipText}>{tx.paymentMethod}</Text></View>
                  <View style={styles.txChip}><Text style={styles.txChipText}>{tx.specialty}</Text></View>
                  <View style={{ flex: 1 }} />
                  <Text style={styles.txPlatformFee}>Fee: {tx.country === "India" ? "₹" : "A$"}{tx.platformFee}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Payouts Tab */}
        {activeTab === "payouts" && (
          <View style={styles.tabContent}>
            <View style={styles.payoutSummary}>
              <View style={styles.payoutSumCard}>
                <Text style={styles.payoutSumLabel}>Pending</Text>
                <Text style={[styles.payoutSumAmount, { color: "#92400E" }]}>₹{totalPending.toLocaleString("en-IN")}</Text>
                <Text style={styles.payoutSumCount}>{pendingPayouts.length} coaches</Text>
              </View>
              <View style={styles.payoutSumCard}>
                <Text style={styles.payoutSumLabel}>Processed</Text>
                <Text style={[styles.payoutSumAmount, { color: "#059669" }]}>₹{totalProcessed.toLocaleString("en-IN")}</Text>
                <Text style={styles.payoutSumCount}>{processedPayouts.length} payouts</Text>
              </View>
            </View>
            <Text style={styles.sectionTitle}>Pending Payouts</Text>
            {pendingPayouts.map((p) => (
              <View key={p.id} style={styles.payoutCard}>
                <View style={styles.payoutCardTop}>
                  <View style={styles.payoutAvatar}>
                    <Text style={styles.payoutAvatarText}>{p.coachName[0]}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.payoutCoachName}>{p.coachName}</Text>
                    <Text style={styles.payoutMeta}>{p.country} · {p.period} · {p.sessionsCount} sessions</Text>
                  </View>
                  <Pressable
                    style={styles.processBtn}
                    onPress={() => {
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                      processCoachPayout(p.id);
                    }}
                  >
                    <Text style={styles.processBtnText}>Process</Text>
                  </Pressable>
                </View>
                <View style={styles.payoutBreakdown}>
                  <View style={styles.payoutBRow}>
                    <Text style={styles.payoutBLabel}>Total Earnings</Text>
                    <Text style={styles.payoutBVal}>{p.country === "India" ? "₹" : "A$"}{p.totalEarnings.toLocaleString()}</Text>
                  </View>
                  <View style={styles.payoutBRow}>
                    <Text style={styles.payoutBLabel}>Platform Cut (20%)</Text>
                    <Text style={[styles.payoutBVal, { color: "#DC2626" }]}>-{p.country === "India" ? "₹" : "A$"}{p.platformCommission.toLocaleString()}</Text>
                  </View>
                  <View style={[styles.payoutBRow, { borderTopWidth: 1, borderTopColor: C.border, paddingTop: 8 }]}>
                    <Text style={[styles.payoutBLabel, { fontFamily: "Inter_700Bold" }]}>Net Payout</Text>
                    <Text style={[styles.payoutBVal, { color: "#059669", fontFamily: "Inter_700Bold" }]}>{p.country === "India" ? "₹" : "A$"}{p.netPayout.toLocaleString()}</Text>
                  </View>
                </View>
              </View>
            ))}
            {processedPayouts.length > 0 && (
              <>
                <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Processed Payouts</Text>
                {processedPayouts.map((p) => (
                  <View key={p.id} style={[styles.payoutCard, { opacity: 0.7 }]}>
                    <View style={styles.payoutCardTop}>
                      <View style={[styles.payoutAvatar, { backgroundColor: "#059669" }]}>
                        <Text style={styles.payoutAvatarText}>{p.coachName[0]}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.payoutCoachName}>{p.coachName}</Text>
                        <Text style={styles.payoutMeta}>{p.period} · {p.sessionsCount} sessions</Text>
                      </View>
                      <View style={styles.processedBadge}>
                        <Ionicons name="checkmark-circle" size={14} color="#059669" />
                        <Text style={styles.processedText}>Done</Text>
                      </View>
                    </View>
                    <Text style={[styles.payoutBVal, { color: "#059669" }]}>
                      {p.country === "India" ? "₹" : "A$"}{p.netPayout.toLocaleString()} paid on {p.payoutDate}
                    </Text>
                  </View>
                ))}
              </>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function BreakdownRow({ label, value, country, color }: { label: string; value: number; country: string; color: string }) {
  const symbol = country === "Australia" ? "A$" : "₹";
  const formatted = country === "Australia" ? Math.abs(value).toFixed(2) : Math.abs(value).toLocaleString("en-IN");
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
      <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)" }}>{label}</Text>
      <Text style={{ fontSize: 14, fontFamily: "Inter_700Bold", color: value < 0 ? "#FCA5A5" : "white" }}>
        {value < 0 ? "-" : "+"}{symbol}{formatted}
      </Text>
    </View>
  );
}

function SummaryCard({ icon, label, value, sub, color, bg }: { icon: string; label: string; value: string; sub: string; color: string; bg: string }) {
  return (
    <View style={[styles.summaryCard, { backgroundColor: bg }]}>
      <Ionicons name={icon as any} size={22} color={color} />
      <Text style={[styles.summaryValue, { color }]}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summarySub}>{sub}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    justifyContent: "space-between",
  },
  backBtn: { width: 38, height: 38, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: C.text },
  filterRow: { paddingHorizontal: 20, gap: 8, marginBottom: 16 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: C.backgroundSecondary, borderWidth: 1, borderColor: "transparent" },
  filterChipActive: { backgroundColor: "#ECFDF5", borderColor: "#059669" },
  filterChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  filterChipTextActive: { color: "#059669" },
  filterDivider: { width: 1, backgroundColor: C.border, marginVertical: 4 },
  tabRow: { flexDirection: "row", marginHorizontal: 20, marginBottom: 20, backgroundColor: C.backgroundSecondary, borderRadius: 12, padding: 4 },
  tab: { flex: 1, paddingVertical: 10, alignItems: "center", borderRadius: 10 },
  tabActive: { backgroundColor: C.backgroundCard },
  tabText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  tabTextActive: { color: C.text },
  tabContent: { paddingHorizontal: 20, gap: 12 },
  revenueCard: {
    backgroundColor: C.primary,
    borderRadius: 20,
    padding: 20,
    gap: 8,
    marginBottom: 4,
  },
  revenueLabel: { fontSize: 13, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.7)" },
  revenueAmount: { fontSize: 32, fontFamily: "Inter_700Bold", color: "#fff" },
  revenueBreakdown: { gap: 8, marginTop: 8, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.2)", paddingTop: 12 },
  summaryGrid: { flexDirection: "row", gap: 12 },
  summaryCard: { flex: 1, borderRadius: 16, padding: 16, gap: 4, alignItems: "flex-start" },
  summaryValue: { fontSize: 20, fontFamily: "Inter_700Bold" },
  summaryLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.text },
  summarySub: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  section: { gap: 12 },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text },
  countryRow: { flexDirection: "row", gap: 12 },
  countryCard: { flex: 1, borderRadius: 16, padding: 16, gap: 4, alignItems: "center" },
  countryFlag: { fontSize: 28 },
  countryName: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.textSecondary },
  countryAmount: { fontSize: 18, fontFamily: "Inter_700Bold" },
  countryCount: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  tierRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  tierBadge: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  tierBadgeText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  tierBar: { height: 8, backgroundColor: C.backgroundSecondary, borderRadius: 4, overflow: "hidden", flex: 1 },
  tierBarFill: { height: "100%", borderRadius: 4 },
  tierAmount: { fontSize: 13, fontFamily: "Inter_700Bold", color: C.text },
  tierCount: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  txCard: { backgroundColor: C.backgroundCard, borderRadius: 14, padding: 14, gap: 10, shadowColor: C.navy, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  txCardHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  txStatusDot: { width: 8, height: 8, borderRadius: 4 },
  txBookingId: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  txTime: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
  txCardAmount: { fontSize: 16, fontFamily: "Inter_700Bold", color: C.text },
  txCardBody: { flexDirection: "row", alignItems: "center", gap: 8 },
  txUser: { fontSize: 13, fontFamily: "Inter_700Bold", color: C.text },
  txCoach: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.primary },
  txCardFooter: { flexDirection: "row", alignItems: "center", gap: 8 },
  txChip: { backgroundColor: C.backgroundSecondary, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  txChipText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  txPlatformFee: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#059669" },
  payoutSummary: { flexDirection: "row", gap: 12, marginBottom: 8 },
  payoutSumCard: { flex: 1, backgroundColor: C.backgroundCard, borderRadius: 16, padding: 16, gap: 4, alignItems: "center" },
  payoutSumLabel: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textMuted },
  payoutSumAmount: { fontSize: 22, fontFamily: "Inter_700Bold" },
  payoutSumCount: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
  payoutCard: { backgroundColor: C.backgroundCard, borderRadius: 16, padding: 16, gap: 12, shadowColor: C.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
  payoutCardTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  payoutAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.primary, alignItems: "center", justifyContent: "center" },
  payoutAvatarText: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  payoutCoachName: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text },
  payoutMeta: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 2 },
  processBtn: { backgroundColor: C.primary, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  processBtnText: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#fff" },
  payoutBreakdown: { gap: 8 },
  payoutBRow: { flexDirection: "row", justifyContent: "space-between" },
  payoutBLabel: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textMuted },
  payoutBVal: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.text },
  processedBadge: { flexDirection: "row", alignItems: "center", gap: 4 },
  processedText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#059669" },
});
