import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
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
import { useOnboarding } from "@/contexts/OnboardingContext";
import type { ApplicationStatus } from "@/contexts/OnboardingContext";

const C = colors.light;

const STATUS_CONFIG: Record<ApplicationStatus, { label: string; color: string; bg: string; icon: string }> = {
  pending: { label: "Pending Review", color: "#92400E", bg: "#FFFBEB", icon: "time-outline" },
  approved: { label: "Approved", color: C.primary, bg: "#EDF7F1", icon: "checkmark-circle-outline" },
  rejected: { label: "Rejected", color: C.error, bg: "#FEF2F2", icon: "close-circle-outline" },
  changes_required: { label: "Changes Required", color: "#0284C7", bg: "#E0F2FE", icon: "refresh-circle-outline" },
  draft: { label: "Draft", color: C.textMuted, bg: C.backgroundSecondary, icon: "document-outline" },
};

const FILTER_TABS: { key: ApplicationStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "changes_required", label: "Changes" },
];

export default function AdminDashboard() {
  const insets = useSafeAreaInsets();
  const { pendingApplications } = useOnboarding();
  const [activeFilter, setActiveFilter] = useState<ApplicationStatus | "all">("all");
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered =
    activeFilter === "all"
      ? pendingApplications
      : pendingApplications.filter((a) => a.status === activeFilter);

  const counts = {
    pending: pendingApplications.filter((a) => a.status === "pending").length,
    approved: pendingApplications.filter((a) => a.status === "approved").length,
    rejected: pendingApplications.filter((a) => a.status === "rejected").length,
    changes_required: pendingApplications.filter((a) => a.status === "changes_required").length,
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 60 : insets.bottom + 40 }}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: topPad + 12 }]}>
          <View>
            <Text style={styles.headerTitle}>Admin Dashboard</Text>
            <Text style={styles.headerSub}>Coach Application Queue</Text>
          </View>
          <View style={styles.adminBadge}>
            <Ionicons name="shield-checkmark" size={14} color="#fff" />
            <Text style={styles.adminBadgeText}>Admin</Text>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: "#FFFBEB" }]}>
            <Text style={[styles.statNum, { color: "#92400E" }]}>{counts.pending}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#EDF7F1" }]}>
            <Text style={[styles.statNum, { color: C.primary }]}>{counts.approved}</Text>
            <Text style={styles.statLabel}>Approved</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#FEF2F2" }]}>
            <Text style={[styles.statNum, { color: C.error }]}>{counts.rejected}</Text>
            <Text style={styles.statLabel}>Rejected</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#E0F2FE" }]}>
            <Text style={[styles.statNum, { color: "#0284C7" }]}>{counts.changes_required}</Text>
            <Text style={styles.statLabel}>Changes</Text>
          </View>
        </View>

        {/* Filter Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTER_TABS.map((tab) => (
            <Pressable
              key={tab.key}
              style={[styles.filterTab, activeFilter === tab.key && styles.filterTabActive]}
              onPress={() => { setActiveFilter(tab.key); Haptics.selectionAsync(); }}
            >
              <Text style={[styles.filterTabText, activeFilter === tab.key && styles.filterTabTextActive]}>
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Applications List */}
        <View style={styles.listContainer}>
          {filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="folder-open-outline" size={48} color={C.border} />
              <Text style={styles.emptyTitle}>No applications</Text>
              <Text style={styles.emptySubtitle}>No applications in this category</Text>
            </View>
          ) : (
            filtered.map((app) => {
              const sc = STATUS_CONFIG[app.status];
              return (
                <Pressable
                  key={app.id}
                  style={({ pressed }) => [styles.appCard, pressed && { opacity: 0.85 }]}
                  onPress={() => {
                    Haptics.selectionAsync();
                    router.push({ pathname: "/admin/review/[id]", params: { id: app.id } });
                  }}
                >
                  <View style={styles.appCardTop}>
                    <View style={styles.appAvatar}>
                      <Text style={styles.appAvatarText}>{app.name[0]}</Text>
                    </View>
                    <View style={styles.appInfo}>
                      <Text style={styles.appName}>{app.name}</Text>
                      <Text style={styles.appMeta}>
                        {app.city}, {app.country} · {app.yearsExperience}y exp
                      </Text>
                      <Text style={styles.appRole}>
                        {app.playingRole} · {app.highestLevel} level
                      </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
                      <Ionicons name={sc.icon as any} size={13} color={sc.color} />
                      <Text style={[styles.statusText, { color: sc.color }]}>{sc.label}</Text>
                    </View>
                  </View>

                  <View style={styles.appCardMeta}>
                    <View style={styles.certRow}>
                      {app.certifications.map((c) => (
                        <View key={c} style={styles.certChip}>
                          <Text style={styles.certChipText}>{c}</Text>
                        </View>
                      ))}
                    </View>
                    <View style={styles.docsRow}>
                      <DocsIndicator label="Photo" ok={app.hasProfilePhoto} />
                      <DocsIndicator label="ID" ok={app.hasIdProof} />
                      <DocsIndicator label="Cert" ok={app.hasCertificates} />
                      <DocsIndicator label="Video" ok={app.hasActionVideos} />
                    </View>
                  </View>

                  <View style={styles.appCardFooter}>
                    <View style={styles.submittedRow}>
                      <Ionicons name="calendar-outline" size={12} color={C.textMuted} />
                      <Text style={styles.submittedText}>Submitted {app.submittedAt}</Text>
                    </View>
                    {app.adminNote && (
                      <Text style={styles.adminNotePreview} numberOfLines={1}>
                        Note: {app.adminNote}
                      </Text>
                    )}
                    <View style={styles.reviewBtn}>
                      <Text style={styles.reviewBtnText}>Review</Text>
                      <Ionicons name="arrow-forward" size={13} color={C.primary} />
                    </View>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function DocsIndicator({ label, ok }: { label: string; ok: boolean }) {
  return (
    <View style={[styles.docChip, { backgroundColor: ok ? "#EDF7F1" : "#FEF2F2" }]}>
      <Ionicons name={ok ? "checkmark" : "close"} size={10} color={ok ? C.primary : C.error} />
      <Text style={[styles.docChipText, { color: ok ? C.primary : C.error }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  headerTitle: { fontSize: 26, fontFamily: "Inter_700Bold", color: C.text },
  headerSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 2 },
  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: C.navy,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  adminBadgeText: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#fff" },
  statsGrid: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    gap: 4,
  },
  statNum: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_500Medium", color: C.textMuted },
  filterRow: { paddingHorizontal: 20, gap: 8, marginBottom: 16 },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: C.backgroundSecondary,
    borderWidth: 1,
    borderColor: "transparent",
  },
  filterTabActive: { backgroundColor: "#EDF7F1", borderColor: C.primary },
  filterTabText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  filterTabTextActive: { color: C.primary },
  listContainer: { paddingHorizontal: 20, gap: 12 },
  emptyState: { alignItems: "center", paddingVertical: 60, gap: 10 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.textSecondary },
  emptySubtitle: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textMuted },
  appCard: {
    backgroundColor: C.backgroundCard,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 4,
  },
  appCardTop: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  appAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  appAvatarText: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
  appInfo: { flex: 1, gap: 3 },
  appName: { fontSize: 16, fontFamily: "Inter_700Bold", color: C.text },
  appMeta: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
  appRole: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: C.primary },
  statusBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    alignItems: "center",
    gap: 3,
  },
  statusText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  appCardMeta: { gap: 8 },
  certRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  certChip: {
    backgroundColor: "#FFF8E7",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  certChipText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: "#92400E" },
  docsRow: { flexDirection: "row", gap: 6 },
  docChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  docChipText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  appCardFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  submittedRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  submittedText: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
  adminNotePreview: { flex: 1, fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted, fontStyle: "italic" },
  reviewBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  reviewBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.primary },
});
