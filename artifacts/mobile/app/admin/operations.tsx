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
import { useAdmin } from "@/contexts/AdminContext";
import { useApp } from "@/contexts/AppContext";

const C = colors.light;

const TIER_COLORS = ["", "#64748B", "#0284C7", "#1A6B3C", "#D4A017"];
const TIER_LABELS = ["", "Certified", "State", "Elite", "International"];

export default function OperationsDashboard() {
  const insets = useSafeAreaInsets();
  const { transactions, platformUsers } = useAdmin();
  const { coaches } = useApp();
  const [activeTab, setActiveTab] = useState<"coaches" | "users" | "bookings">("coaches");
  const topPad = Platform.OS === "web" ? 20 : insets.top;

  const coachStats = useMemo(() => coaches.map((coach) => {
    const coachTx = transactions.filter((t) => t.coachId === coach.id && t.paymentStatus === "paid");
    const totalEarnings = coachTx.reduce((s, t) => s + t.totalAmount, 0);
    const revenue = coachTx.reduce((s, t) => s + t.coachPayout, 0);
    const sessions = coachTx.length;
    const utilizationPct = Math.min(100, Math.round((sessions / 20) * 100));
    const revenuePerHour = sessions > 0 ? (totalEarnings / (sessions * 1.5)) : 0;
    return { ...coach, totalEarnings, revenue, sessions, utilizationPct, revenuePerHour };
  }).sort((a, b) => b.totalEarnings - a.totalEarnings), [coaches, transactions]);

  const totalSessions = transactions.filter((t) => t.paymentStatus === "paid").length;
  const activeUsers = platformUsers.filter((u) => u.totalSessions > 0).length;
  const avgSessionValue = totalSessions > 0
    ? transactions.filter((t) => t.paymentStatus === "paid").reduce((s, t) => s + t.totalAmount, 0) / totalSessions
    : 0;

  const specialtyBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.filter((t) => t.paymentStatus === "paid").forEach((t) => {
      map[t.specialty] = (map[t.specialty] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [transactions]);

  const topSpenders = useMemo(() =>
    [...platformUsers].sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 5),
    [platformUsers]
  );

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
          <Text style={styles.headerTitle}>Operations</Text>
          <View style={{ width: 38 }} />
        </View>

        {/* Platform KPIs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.kpiRow}>
          <KpiCard icon="people" label="Active Users" value={activeUsers.toString()} color="#7C3AED" bg="#F3E8FF" />
          <KpiCard icon="calendar" label="Total Sessions" value={totalSessions.toString()} color="#0284C7" bg="#E0F2FE" />
          <KpiCard icon="star" label="Active Coaches" value={coaches.filter((c) => c.isAvailable).length.toString()} color={C.primary} bg="#EDF7F1" />
          <KpiCard icon="cash-outline" label="Avg Session" value={`₹${Math.round(avgSessionValue).toLocaleString("en-IN")}`} color="#92400E" bg="#FFFBEB" />
        </ScrollView>

        {/* Tab Nav */}
        <View style={styles.tabRow}>
          {(["coaches", "users", "bookings"] as const).map((tab) => (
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

        {/* Coaches Tab */}
        {activeTab === "coaches" && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Coach Utilization</Text>
            {coachStats.map((coach) => (
              <Pressable
                key={coach.id}
                style={({ pressed }) => [styles.coachCard, pressed && { opacity: 0.85 }]}
                onPress={() => { Haptics.selectionAsync(); router.push({ pathname: "/admin/coach/[id]", params: { id: coach.id } }); }}
              >
                <View style={styles.coachCardTop}>
                  <View style={[styles.tierCircle, { backgroundColor: TIER_COLORS[coach.tier] }]}>
                    <Text style={styles.tierCircleText}>T{coach.tier}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.coachName}>{coach.name}</Text>
                    <Text style={styles.coachMeta}>{coach.location}, {coach.country}</Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={styles.coachEarnings}>
                      {coach.country === "India" ? "₹" : "A$"}{coach.totalEarnings.toLocaleString()}
                    </Text>
                    <Text style={styles.coachSessions}>{coach.sessions} sessions</Text>
                  </View>
                </View>
                <View style={styles.utilizationRow}>
                  <Text style={styles.utilizationLabel}>Utilization</Text>
                  <View style={styles.utilizationBar}>
                    <View style={[styles.utilizationFill, {
                      width: `${coach.utilizationPct}%` as any,
                      backgroundColor: coach.utilizationPct > 70 ? C.primary : coach.utilizationPct > 40 ? "#0284C7" : "#94A3B8"
                    }]} />
                  </View>
                  <Text style={styles.utilizationPct}>{coach.utilizationPct}%</Text>
                </View>
                <View style={styles.coachMetaRow}>
                  <View style={styles.metaChip}>
                    <Ionicons name="star" size={11} color="#D4A017" />
                    <Text style={styles.metaChipText}>{coach.rating}</Text>
                  </View>
                  <View style={styles.metaChip}>
                    <Ionicons name={coach.isAvailable ? "ellipse" : "ellipse-outline"} size={10} color={coach.isAvailable ? C.primary : C.textMuted} />
                    <Text style={styles.metaChipText}>{coach.isAvailable ? "Available" : "Unavailable"}</Text>
                  </View>
                  <View style={{ flex: 1 }} />
                  <Text style={styles.rphLabel}>
                    {coach.country === "India" ? "₹" : "A$"}{Math.round(coach.revenuePerHour)}/hr
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Top Spenders</Text>
            {topSpenders.map((user, i) => (
              <Pressable
                key={user.id}
                style={({ pressed }) => [styles.userCard, pressed && { opacity: 0.85 }]}
                onPress={() => { Haptics.selectionAsync(); router.push({ pathname: "/admin/users/[id]", params: { id: user.id } }); }}
              >
                <View style={styles.rankBadge}>
                  <Text style={styles.rankNum}>#{i + 1}</Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.userName}>{user.name}</Text>
                  <Text style={styles.userMeta}>{user.city}, {user.country} · {user.totalSessions} sessions</Text>
                </View>
                {user.flags.frequentCancellations && (
                  <View style={styles.flagChip}>
                    <Ionicons name="warning" size={11} color="#92400E" />
                    <Text style={styles.flagText}>Flags</Text>
                  </View>
                )}
                <Text style={styles.userSpent}>
                  {user.country === "India" ? "₹" : "A$"}{user.totalSpent.toLocaleString()}
                </Text>
                <Ionicons name="chevron-forward" size={16} color={C.border} />
              </Pressable>
            ))}
            <Pressable
              style={styles.viewAllBtn}
              onPress={() => { Haptics.selectionAsync(); router.push("/admin/users" as any); }}
            >
              <Text style={styles.viewAllText}>View All Users</Text>
              <Ionicons name="arrow-forward" size={14} color={C.primary} />
            </Pressable>
          </View>
        )}

        {/* Bookings Tab */}
        {activeTab === "bookings" && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Demand by Specialty</Text>
            {specialtyBreakdown.map(([specialty, count]) => (
              <View key={specialty} style={styles.specialtyRow}>
                <Text style={styles.specialtyName}>{specialty}</Text>
                <View style={styles.specialtyBar}>
                  <View style={[styles.specialtyFill, {
                    width: `${(count / specialtyBreakdown[0][1]) * 100}%` as any,
                  }]} />
                </View>
                <Text style={styles.specialtyCount}>{count}</Text>
              </View>
            ))}

            <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Booking Status Breakdown</Text>
            <View style={styles.statusGrid}>
              <StatusCard label="Paid" count={transactions.filter((t) => t.paymentStatus === "paid").length} color="#059669" bg="#ECFDF5" icon="checkmark-circle" />
              <StatusCard label="Refunded" count={transactions.filter((t) => t.paymentStatus === "refunded").length} color="#CA8A04" bg="#FEF9C3" icon="return-down-back" />
              <StatusCard label="Failed" count={transactions.filter((t) => t.paymentStatus === "failed").length} color="#DC2626" bg="#FEF2F2" icon="close-circle" />
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Cancellation Alerts</Text>
            {platformUsers.filter((u) => u.flags.frequentCancellations || u.flags.disputesRaised > 0).map((user) => (
              <View key={user.id} style={styles.alertCard}>
                <Ionicons name="warning" size={18} color="#92400E" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.alertName}>{user.name}</Text>
                  <Text style={styles.alertMeta}>
                    {user.flags.frequentCancellations ? "Frequent cancellations" : ""}
                    {user.flags.frequentCancellations && user.flags.disputesRaised > 0 ? " · " : ""}
                    {user.flags.disputesRaised > 0 ? `${user.flags.disputesRaised} dispute(s) raised` : ""}
                  </Text>
                </View>
                <Pressable onPress={() => { Haptics.selectionAsync(); router.push({ pathname: "/admin/users/[id]", params: { id: user.id } }); }}>
                  <Text style={styles.alertView}>View</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function KpiCard({ icon, label, value, color, bg }: { icon: string; label: string; value: string; color: string; bg: string }) {
  return (
    <View style={[styles.kpiCard, { backgroundColor: bg }]}>
      <Ionicons name={icon as any} size={20} color={color} />
      <Text style={[styles.kpiValue, { color }]}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </View>
  );
}

function StatusCard({ label, count, color, bg, icon }: { label: string; count: number; color: string; bg: string; icon: string }) {
  return (
    <View style={[styles.statusCard, { backgroundColor: bg }]}>
      <Ionicons name={icon as any} size={22} color={color} />
      <Text style={[styles.statusCount, { color }]}>{count}</Text>
      <Text style={styles.statusLabel}>{label}</Text>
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
  kpiRow: { paddingHorizontal: 20, gap: 12, marginBottom: 20 },
  kpiCard: { borderRadius: 16, padding: 16, alignItems: "center", gap: 6, minWidth: 110 },
  kpiValue: { fontSize: 22, fontFamily: "Inter_700Bold" },
  kpiLabel: { fontSize: 11, fontFamily: "Inter_500Medium", color: C.textMuted, textAlign: "center" },
  tabRow: { flexDirection: "row", marginHorizontal: 20, marginBottom: 20, backgroundColor: C.backgroundSecondary, borderRadius: 12, padding: 4 },
  tab: { flex: 1, paddingVertical: 10, alignItems: "center", borderRadius: 10 },
  tabActive: { backgroundColor: C.backgroundCard },
  tabText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  tabTextActive: { color: C.text },
  tabContent: { paddingHorizontal: 20, gap: 12 },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text },
  coachCard: { backgroundColor: C.backgroundCard, borderRadius: 16, padding: 16, gap: 12, shadowColor: C.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
  coachCardTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  tierCircle: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  tierCircleText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  coachName: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text },
  coachMeta: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
  coachEarnings: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text },
  coachSessions: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  utilizationRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  utilizationLabel: { fontSize: 12, fontFamily: "Inter_500Medium", color: C.textMuted, width: 72 },
  utilizationBar: { flex: 1, height: 6, backgroundColor: C.backgroundSecondary, borderRadius: 3, overflow: "hidden" },
  utilizationFill: { height: "100%", borderRadius: 3 },
  utilizationPct: { fontSize: 12, fontFamily: "Inter_700Bold", color: C.text, width: 36, textAlign: "right" },
  coachMetaRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  metaChip: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: C.backgroundSecondary, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  metaChipText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  rphLabel: { fontSize: 12, fontFamily: "Inter_700Bold", color: C.primary },
  userCard: { backgroundColor: C.backgroundCard, borderRadius: 14, padding: 14, flexDirection: "row", alignItems: "center", gap: 12, shadowColor: C.navy, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  rankBadge: { width: 28, height: 28, borderRadius: 14, backgroundColor: C.backgroundSecondary, alignItems: "center", justifyContent: "center" },
  rankNum: { fontSize: 12, fontFamily: "Inter_700Bold", color: C.textMuted },
  userName: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.text },
  userMeta: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  flagChip: { flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: "#FFFBEB", borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3 },
  flagText: { fontSize: 10, fontFamily: "Inter_700Bold", color: "#92400E" },
  userSpent: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.text },
  viewAllBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, padding: 16, backgroundColor: "#EDF7F1", borderRadius: 14 },
  viewAllText: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.primary },
  specialtyRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  specialtyName: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.text, width: 100 },
  specialtyBar: { flex: 1, height: 8, backgroundColor: C.backgroundSecondary, borderRadius: 4, overflow: "hidden" },
  specialtyFill: { height: "100%", backgroundColor: C.primary, borderRadius: 4 },
  specialtyCount: { fontSize: 13, fontFamily: "Inter_700Bold", color: C.text, width: 24, textAlign: "right" },
  statusGrid: { flexDirection: "row", gap: 12 },
  statusCard: { flex: 1, borderRadius: 14, padding: 14, alignItems: "center", gap: 6 },
  statusCount: { fontSize: 24, fontFamily: "Inter_700Bold" },
  statusLabel: { fontSize: 12, fontFamily: "Inter_500Medium", color: C.textMuted },
  alertCard: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#FFFBEB", borderRadius: 12, padding: 14 },
  alertName: { fontSize: 13, fontFamily: "Inter_700Bold", color: C.text },
  alertMeta: { fontSize: 11, fontFamily: "Inter_400Regular", color: "#92400E", marginTop: 2 },
  alertView: { fontSize: 13, fontFamily: "Inter_700Bold", color: C.primary },
});
