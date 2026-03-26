import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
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
import { useAdmin, type AdminRole } from "@/contexts/AdminContext";
import { useAuth } from "@/contexts/AuthContext";
import { useOnboarding } from "@/contexts/OnboardingContext";

const ADMIN_EMAILS = ["raj@example.com"];

const C = colors.light;

const ROLE_CONFIG: Record<AdminRole, { label: string; color: string; bg: string }> = {
  super_admin: { label: "Super Admin", color: "#7C3AED", bg: "#F3E8FF" },
  admin: { label: "Admin", color: C.navy, bg: "#E0E7FF" },
  employee: { label: "Employee", color: "#0284C7", bg: "#E0F2FE" },
};

type NavTile = {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  color: string;
  bg: string;
  route: string;
  requiresPermission?: keyof ReturnType<typeof useAdmin>["permissions"];
};

const NAV_TILES: NavTile[] = [
  {
    id: "finance",
    icon: "bar-chart-outline",
    title: "Finance",
    subtitle: "Revenue, payouts & reports",
    color: "#059669",
    bg: "#ECFDF5",
    route: "/admin/finance",
    requiresPermission: "viewFinance",
  },
  {
    id: "operations",
    icon: "analytics-outline",
    title: "Operations",
    subtitle: "Coaches, users & bookings",
    color: "#0284C7",
    bg: "#E0F2FE",
    route: "/admin/operations",
  },
  {
    id: "coaches",
    icon: "people-outline",
    title: "Coach Queue",
    subtitle: "Applications & approvals",
    color: "#92400E",
    bg: "#FFFBEB",
    route: "/admin/coaches",
  },
  {
    id: "users",
    icon: "person-circle-outline",
    title: "Users",
    subtitle: "Search & manage users",
    color: "#7C3AED",
    bg: "#F3E8FF",
    route: "/admin/users",
    requiresPermission: "manageUsers",
  },
  {
    id: "support",
    icon: "chatbubble-ellipses-outline",
    title: "Support",
    subtitle: "Tickets & customer issues",
    color: "#DC2626",
    bg: "#FEF2F2",
    route: "/admin/support",
    requiresPermission: "viewSupport",
  },
];

export default function AdminHome() {
  const insets = useSafeAreaInsets();
  const { user: authUser } = useAuth();
  const { adminRole, setAdminRole, permissions, transactions, payouts, tickets } = useAdmin();
  const { pendingApplications } = useOnboarding();
  const [showRolePicker, setShowRolePicker] = useState(false);
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!ADMIN_EMAILS.includes(authUser?.email ?? "")) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.light.background }}>
        <Ionicons name="lock-closed-outline" size={40} color={colors.light.textMuted} />
        <Text style={{ marginTop: 12, fontSize: 16, fontFamily: "Inter_600SemiBold", color: colors.light.text }}>Access Restricted</Text>
        <Text style={{ marginTop: 6, fontSize: 13, fontFamily: "Inter_400Regular", color: colors.light.textMuted, textAlign: "center", paddingHorizontal: 40 }}>
          You don't have permission to view the admin panel.
        </Text>
        <Pressable style={{ marginTop: 20, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: colors.light.primary, borderRadius: 10 }} onPress={() => router.replace("/(tabs)")}>
          <Text style={{ color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const rc = ROLE_CONFIG[adminRole];

  const todayStr = "2026-03-22";
  const todayTx = transactions.filter((t) => t.timestamp.startsWith(todayStr));
  const todayRevenue = todayTx.filter((t) => t.paymentStatus === "paid").reduce((s, t) => s + t.platformFee, 0);
  const pendingCoaches = pendingApplications.filter((a) => a.status === "pending").length;
  const openTickets = tickets.filter((t) => t.status === "open" || t.status === "in_progress").length;
  const pendingPayouts = payouts.filter((p) => p.payoutStatus === "pending").reduce((s, p) => s + p.netPayout, 0);

  const handleRoleChange = (role: AdminRole) => {
    Alert.alert(
      "Switch Role",
      `Switch to ${ROLE_CONFIG[role].label} mode?\n\nThis simulates RBAC access control.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Switch", onPress: async () => { await setAdminRole(role); setShowRolePicker(false); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } },
      ]
    );
  };

  const navigateTo = (tile: NavTile) => {
    Haptics.selectionAsync();
    if (tile.requiresPermission && !permissions[tile.requiresPermission]) {
      Alert.alert("Access Restricted", `Your role (${ROLE_CONFIG[adminRole].label}) doesn't have permission to access this section.`);
      return;
    }
    if (tile.id === "coaches") {
      router.push("/admin/coaches" as any);
    } else {
      router.push(tile.route as any);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 60 : insets.bottom + 40 }}
      >
        {/* Header */}
        <View style={[styles.headerWrap, { paddingTop: topPad + 8 }]}>
          {/* Top nav row: back + find coach */}
          <View style={styles.topNav}>
            <Pressable
              style={styles.backBtn}
              onPress={() => { Haptics.selectionAsync(); router.replace("/(tabs)"); }}
              hitSlop={8}
            >
              <Ionicons name="arrow-back" size={20} color={C.text} />
              <Text style={styles.backBtnLabel}>App</Text>
            </Pressable>
            <Pressable
              style={styles.findCoachBtn}
              onPress={() => { Haptics.selectionAsync(); router.replace("/(tabs)"); }}
            >
              <Ionicons name="search-outline" size={16} color={C.primary} />
              <Text style={styles.findCoachLabel}>Find a Coach</Text>
            </Pressable>
          </View>
          {/* Title row */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Admin Dashboard</Text>
              <Text style={styles.headerSub}>CricCoach Control Panel</Text>
            </View>
            <Pressable
              style={[styles.roleBadge, { backgroundColor: rc.bg }]}
              onPress={() => { setShowRolePicker(!showRolePicker); Haptics.selectionAsync(); }}
            >
              <Ionicons name="shield-checkmark" size={14} color={rc.color} />
              <Text style={[styles.roleBadgeText, { color: rc.color }]}>{rc.label}</Text>
              <Ionicons name="chevron-down" size={12} color={rc.color} />
            </Pressable>
          </View>
        </View>

        {/* Role Picker */}
        {showRolePicker && (
          <View style={styles.rolePickerPanel}>
            <Text style={styles.rolePickerTitle}>Switch Role (Demo)</Text>
            {(["super_admin", "admin", "employee"] as AdminRole[]).map((role) => {
              const rrc = ROLE_CONFIG[role];
              return (
                <Pressable
                  key={role}
                  style={[styles.roleOption, adminRole === role && { backgroundColor: rrc.bg }]}
                  onPress={() => handleRoleChange(role)}
                >
                  <View style={[styles.roleOptionDot, { backgroundColor: rrc.color }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.roleOptionLabel, adminRole === role && { color: rrc.color }]}>{rrc.label}</Text>
                    <Text style={styles.roleOptionDesc}>
                      {role === "super_admin" ? "Full access — all features" : role === "admin" ? "Most access — no admin management" : "Limited — users & support only"}
                    </Text>
                  </View>
                  {adminRole === role && <Ionicons name="checkmark-circle" size={18} color={rrc.color} />}
                </Pressable>
              );
            })}
          </View>
        )}

        {/* Today's Quick Stats */}
        <Text style={styles.sectionLabel}>Today's Overview</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statsRow}>
          {permissions.viewFinance && (
            <View style={[styles.statCard, { backgroundColor: "#ECFDF5" }]}>
              <Ionicons name="trending-up" size={18} color="#059669" />
              <Text style={[styles.statNum, { color: "#059669" }]}>₹{todayRevenue.toLocaleString("en-IN")}</Text>
              <Text style={styles.statLabel}>Revenue Today</Text>
            </View>
          )}
          <View style={[styles.statCard, { backgroundColor: "#FFFBEB" }]}>
            <Ionicons name="hourglass-outline" size={18} color="#92400E" />
            <Text style={[styles.statNum, { color: "#92400E" }]}>{pendingCoaches}</Text>
            <Text style={styles.statLabel}>Coach Pending</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#FEF2F2" }]}>
            <Ionicons name="chatbubble-outline" size={18} color="#DC2626" />
            <Text style={[styles.statNum, { color: "#DC2626" }]}>{openTickets}</Text>
            <Text style={styles.statLabel}>Open Tickets</Text>
          </View>
          {permissions.viewPayouts && (
            <View style={[styles.statCard, { backgroundColor: "#F0FDF4" }]}>
              <Ionicons name="wallet-outline" size={18} color={C.primary} />
              <Text style={[styles.statNum, { color: C.primary }]}>₹{Math.round(pendingPayouts / 1000)}K</Text>
              <Text style={styles.statLabel}>Payouts Due</Text>
            </View>
          )}
        </ScrollView>

        {/* Navigation Tiles */}
        <Text style={styles.sectionLabel}>Sections</Text>
        <View style={styles.tilesGrid}>
          {NAV_TILES.map((tile) => {
            const locked = tile.requiresPermission && !permissions[tile.requiresPermission];
            return (
              <Pressable
                key={tile.id}
                style={({ pressed }) => [styles.tile, pressed && { opacity: 0.8 }, locked && styles.tileLocked]}
                onPress={() => navigateTo(tile)}
              >
                <View style={[styles.tileIconBox, { backgroundColor: locked ? "#F1F5F9" : tile.bg }]}>
                  <Ionicons name={tile.icon as any} size={26} color={locked ? C.border : tile.color} />
                  {locked && (
                    <View style={styles.lockOverlay}>
                      <Ionicons name="lock-closed" size={12} color={C.textMuted} />
                    </View>
                  )}
                </View>
                <Text style={[styles.tileTitle, locked && { color: C.textMuted }]}>{tile.title}</Text>
                <Text style={styles.tileSub} numberOfLines={2}>{locked ? "No access" : tile.subtitle}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Recent Transactions */}
        {permissions.viewFinance && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>Recent Transactions</Text>
              <Pressable onPress={() => { Haptics.selectionAsync(); router.push("/admin/finance" as any); }}>
                <Text style={styles.seeAll}>See All</Text>
              </Pressable>
            </View>
            <View style={styles.txList}>
              {transactions.slice(0, 4).map((tx) => (
                <View key={tx.id} style={styles.txRow}>
                  <View style={[styles.txIcon, { backgroundColor: tx.paymentStatus === "paid" ? "#ECFDF5" : tx.paymentStatus === "refunded" ? "#FEF9C3" : "#FEF2F2" }]}>
                    <Ionicons
                      name={tx.paymentStatus === "paid" ? "checkmark-circle" : tx.paymentStatus === "refunded" ? "return-down-back" : "close-circle"}
                      size={18}
                      color={tx.paymentStatus === "paid" ? "#059669" : tx.paymentStatus === "refunded" ? "#CA8A04" : "#DC2626"}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.txName} numberOfLines={1}>{tx.userName} → {tx.coachName}</Text>
                    <Text style={styles.txMeta}>{tx.paymentMethod} · {tx.specialty} · {tx.country}</Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={styles.txAmount}>
                      {tx.country === "India" ? "₹" : "A$"}{tx.totalAmount.toLocaleString()}
                    </Text>
                    <Text style={[styles.txStatus, { color: tx.paymentStatus === "paid" ? "#059669" : tx.paymentStatus === "refunded" ? "#CA8A04" : "#DC2626" }]}>
                      {tx.paymentStatus}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </>
        )}

        {/* RBAC Permissions Summary */}
        <View style={styles.permissionsCard}>
          <Text style={styles.permissionsTitle}>Your Permissions ({rc.label})</Text>
          {Object.entries(permissions).map(([key, val]) => (
            <View key={key} style={styles.permRow}>
              <Ionicons name={val ? "checkmark-circle" : "close-circle"} size={14} color={val ? "#059669" : "#DC2626"} />
              <Text style={[styles.permLabel, { color: val ? C.text : C.textMuted }]}>
                {key.replace(/([A-Z])/g, " $1").replace(/^./, s => s.toUpperCase())}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  headerWrap: {
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  topNav: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: C.backgroundCard,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
  backBtnLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text },
  findCoachBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#EDF7F1",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#B6DEC8",
  },
  findCoachLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.primary },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 26, fontFamily: "Inter_700Bold", color: C.text },
  headerSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 2 },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  roleBadgeText: { fontSize: 13, fontFamily: "Inter_700Bold" },
  rolePickerPanel: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: C.backgroundCard,
    borderRadius: 16,
    padding: 16,
    gap: 4,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  rolePickerTitle: { fontSize: 13, fontFamily: "Inter_700Bold", color: C.textMuted, marginBottom: 8 },
  roleOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
  },
  roleOptionDot: { width: 10, height: 10, borderRadius: 5 },
  roleOptionLabel: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text },
  roleOptionDesc: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 2 },
  sectionLabel: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: C.text,
    paddingHorizontal: 20,
    marginBottom: 12,
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingRight: 20,
  },
  seeAll: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.primary },
  statsRow: { paddingHorizontal: 20, gap: 12, marginBottom: 20 },
  statCard: {
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    gap: 6,
    minWidth: 110,
  },
  statNum: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_500Medium", color: C.textMuted, textAlign: "center" },
  tilesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  tile: {
    width: "47%",
    backgroundColor: C.backgroundCard,
    borderRadius: 16,
    padding: 16,
    gap: 8,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },
  tileLocked: { opacity: 0.7 },
  tileIconBox: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  lockOverlay: {
    position: "absolute",
    bottom: -2,
    right: -2,
    backgroundColor: C.backgroundCard,
    borderRadius: 8,
    padding: 2,
  },
  tileTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text },
  tileSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted, lineHeight: 16 },
  txList: { paddingHorizontal: 20, gap: 12, marginBottom: 20 },
  txRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: C.backgroundCard,
    borderRadius: 14,
    padding: 12,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  txIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  txName: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.text },
  txMeta: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 2 },
  txAmount: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.text },
  txStatus: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "capitalize", marginTop: 2 },
  permissionsCard: {
    marginHorizontal: 20,
    marginBottom: 8,
    backgroundColor: C.backgroundCard,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  permissionsTitle: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.text, marginBottom: 4 },
  permRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  permLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
});
