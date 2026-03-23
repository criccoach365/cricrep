import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { useOnboarding } from "@/contexts/OnboardingContext";
import { TIERS } from "@/utils/pricing";
import type { ApplicationStatus } from "@/contexts/OnboardingContext";

const C = colors.light;

const STATUS_CONFIG: Record<ApplicationStatus, { label: string; color: string; bg: string }> = {
  pending: { label: "Under Review", color: "#92400E", bg: "#FFFBEB" },
  approved: { label: "Approved Coach", color: C.primary, bg: "#EDF7F1" },
  rejected: { label: "Rejected", color: C.error, bg: "#FEF2F2" },
  changes_required: { label: "Changes Required", color: "#0284C7", bg: "#E0F2FE" },
  draft: { label: "Draft", color: C.textMuted, bg: C.backgroundSecondary },
};

const IS_ADMIN = true;

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, sessions, favoriteCoachIds } = useApp();
  const { myApplication } = useOnboarding();

  const completedSessions = sessions.filter((s) => s.status === "completed").length;
  const totalSpent = sessions.filter((s) => s.status === "completed").reduce((acc, s) => acc + s.totalPrice, 0);
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const appStatus = myApplication ? STATUS_CONFIG[myApplication.status] : null;

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 34 + 84 : 100 }}
      contentInsetAdjustmentBehavior="automatic"
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <Image source={{ uri: user.avatar }} style={styles.avatar} />
          <View style={styles.countryBadge}>
            <Text style={styles.countryFlag}>{user.country === "Australia" ? "🇦🇺" : "🇮🇳"}</Text>
          </View>
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={styles.memberBadge}>
            <Ionicons name="checkmark-circle" size={14} color={C.primary} />
            <Text style={styles.memberText}>Member since {user.memberSince}</Text>
          </View>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="cricket" size={22} color={C.primary} />
          <Text style={styles.statValue}>{completedSessions}</Text>
          <Text style={styles.statLabel}>Sessions</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCard}>
          <Ionicons name="heart" size={22} color={C.error} />
          <Text style={styles.statValue}>{favoriteCoachIds.length}</Text>
          <Text style={styles.statLabel}>Favorites</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCard}>
          <Ionicons name="cash" size={22} color={C.gold} />
          <Text style={styles.statValue}>
            {user.country === "India" ? "₹" : "A$"}{totalSpent.toLocaleString()}
          </Text>
          <Text style={styles.statLabel}>Invested</Text>
        </View>
      </View>

      {/* Admin Panel Banner */}
      {IS_ADMIN && (
        <Pressable
          style={({ pressed }) => [styles.adminBanner, pressed && { opacity: 0.9 }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); router.push("/admin"); }}
        >
          <View style={styles.adminBannerLeft}>
            <View style={styles.adminBannerIcon}>
              <Ionicons name="shield-checkmark" size={20} color="#fff" />
            </View>
            <View>
              <Text style={styles.adminBannerTitle}>Admin Dashboard</Text>
              <Text style={styles.adminBannerSub}>Review coach applications & manage platform</Text>
            </View>
          </View>
          <Ionicons name="arrow-forward" size={16} color="#fff" />
        </Pressable>
      )}

      {/* Coach Application Status */}
      {myApplication && appStatus && (
        <View style={[styles.applicationCard, { backgroundColor: appStatus.bg }]}>
          <View style={styles.appCardHeader}>
            <Ionicons
              name={
                myApplication.status === "approved" ? "checkmark-circle" :
                myApplication.status === "rejected" ? "close-circle" :
                myApplication.status === "changes_required" ? "refresh-circle" :
                "time-outline"
              }
              size={22}
              color={appStatus.color}
            />
            <View style={styles.appCardInfo}>
              <Text style={[styles.appStatusLabel, { color: appStatus.color }]}>
                Coach Application · {appStatus.label}
              </Text>
              {myApplication.status === "approved" && myApplication.tier && (
                <View style={[styles.approvedTierChip, { backgroundColor: TIERS[myApplication.tier].bg }]}>
                  <Text style={[styles.approvedTierText, { color: TIERS[myApplication.tier].color }]}>
                    {TIERS[myApplication.tier].label} · {TIERS[myApplication.tier].description}
                  </Text>
                </View>
              )}
              {myApplication.adminNote && (
                <Text style={styles.appAdminNote}>{myApplication.adminNote}</Text>
              )}
            </View>
          </View>
        </View>
      )}

      {/* Become a Coach CTA */}
      {!myApplication && (
        <Pressable
          style={({ pressed }) => [styles.coachCTA, pressed && { opacity: 0.9 }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); router.push("/coach-onboarding"); }}
        >
          <View style={styles.coachCTALeft}>
            <View style={styles.coachCTAIcon}>
              <MaterialCommunityIcons name="cricket" size={22} color={C.primary} />
            </View>
            <View>
              <Text style={styles.coachCTATitle}>Become a Coach</Text>
              <Text style={styles.coachCTASub}>Apply to coach on CricCoach and earn</Text>
            </View>
          </View>
          <View style={styles.coachCTAArrow}>
            <Ionicons name="arrow-forward" size={16} color={C.primary} />
          </View>
        </Pressable>
      )}

      {/* Country Card */}
      <View style={styles.countryCard}>
        <View style={styles.countryCardLeft}>
          <Text style={styles.countryCardFlag}>{user.country === "Australia" ? "🇦🇺" : "🇮🇳"}</Text>
          <View>
            <Text style={styles.countryCardLabel}>Your Region</Text>
            <Text style={styles.countryCardValue}>{user.country}</Text>
          </View>
        </View>
        <Pressable style={styles.changeBtn} onPress={() => Haptics.selectionAsync()}>
          <Text style={styles.changeBtnText}>Change</Text>
        </Pressable>
      </View>

      {/* Menu Groups */}
      {[
        [
          { icon: "card-outline", label: "Payment Methods" },
          { icon: "wallet-outline", label: "Wallet Balance", value: "A$50.00" },
          { icon: "receipt-outline", label: "Transaction History" },
        ],
        [
          { icon: "notifications-outline", label: "Notifications" },
          { icon: "location-outline", label: "Preferred Location" },
          { icon: "globe-outline", label: "Language & Region" },
        ],
        [
          { icon: "shield-checkmark-outline", label: "Privacy & Security" },
          { icon: "help-circle-outline", label: "Help & Support" },
          { icon: "star-outline", label: "Rate the App" },
        ],
        [{ icon: "log-out-outline", label: "Sign Out", accent: true }],
      ].map((group, gi) => (
        <View key={gi} style={styles.menuGroup}>
          {group.map((item: any, i) => (
            <Pressable
              key={item.label}
              style={({ pressed }) => [
                styles.menuItem,
                i < group.length - 1 && styles.menuItemBorder,
                pressed && { opacity: 0.7 },
              ]}
              onPress={() => Haptics.selectionAsync()}
            >
              <Ionicons name={item.icon as any} size={20} color={item.accent ? C.error : C.textSecondary} />
              <Text style={[styles.menuLabel, item.accent && { color: C.error }]}>{item.label}</Text>
              <View style={styles.menuRight}>
                {item.value && <Text style={styles.menuValue}>{item.value}</Text>}
                {!item.accent && <Ionicons name="chevron-forward" size={16} color={C.textMuted} />}
              </View>
            </Pressable>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  headerTitle: { fontSize: 28, fontFamily: "Inter_700Bold", color: C.text },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: C.backgroundCard,
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarContainer: { position: "relative" },
  avatar: { width: 70, height: 70, borderRadius: 35, backgroundColor: C.backgroundSecondary },
  countryBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: C.backgroundCard,
    borderRadius: 10,
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  countryFlag: { fontSize: 13 },
  profileInfo: { flex: 1, gap: 4 },
  name: { fontSize: 20, fontFamily: "Inter_700Bold", color: C.text },
  email: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textMuted },
  memberBadge: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  memberText: { fontSize: 12, fontFamily: "Inter_500Medium", color: C.primary },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: C.backgroundCard,
    marginHorizontal: 20,
    borderRadius: 16,
    paddingVertical: 16,
    marginBottom: 16,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  statCard: { flex: 1, alignItems: "center", gap: 4 },
  statDivider: { width: 1, backgroundColor: C.border, marginVertical: 8 },
  statValue: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.text },
  statLabel: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
  adminBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.navy,
    marginHorizontal: 20,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  adminBannerLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  adminBannerIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  adminBannerTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  adminBannerSub: { fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.65)", marginTop: 1 },
  applicationCard: {
    marginHorizontal: 20,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  appCardHeader: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  appCardInfo: { flex: 1, gap: 6 },
  appStatusLabel: { fontSize: 14, fontFamily: "Inter_700Bold" },
  approvedTierChip: { alignSelf: "flex-start", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  approvedTierText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  appAdminNote: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textSecondary, fontStyle: "italic" },
  coachCTA: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.backgroundCard,
    marginHorizontal: 20,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: C.primary,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  coachCTALeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  coachCTAIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#EDF7F1",
    alignItems: "center",
    justifyContent: "center",
  },
  coachCTATitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text },
  coachCTASub: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 1 },
  coachCTAArrow: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#EDF7F1",
    alignItems: "center",
    justifyContent: "center",
  },
  countryCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.backgroundCard,
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  countryCardLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  countryCardFlag: { fontSize: 28 },
  countryCardLabel: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
  countryCardValue: { fontSize: 16, fontFamily: "Inter_700Bold", color: C.text },
  changeBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10, borderWidth: 1, borderColor: C.primary },
  changeBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.primary },
  menuGroup: {
    backgroundColor: C.backgroundCard,
    marginHorizontal: 20,
    borderRadius: 16,
    marginBottom: 14,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    overflow: "hidden",
  },
  menuItem: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 16, paddingVertical: 14 },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  menuLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium", color: C.text },
  menuRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  menuValue: { fontSize: 14, fontFamily: "Inter_500Medium", color: C.textMuted },
});
