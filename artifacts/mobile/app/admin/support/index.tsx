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
import { useAdmin, type TicketCategory, type TicketStatus } from "@/contexts/AdminContext";

const C = colors.light;

const STATUS_CONFIG: Record<TicketStatus, { label: string; color: string; bg: string; icon: string }> = {
  open: { label: "Open", color: "#DC2626", bg: "#FEF2F2", icon: "radio-button-on" },
  in_progress: { label: "In Progress", color: "#0284C7", bg: "#E0F2FE", icon: "time-outline" },
  waiting_user: { label: "Waiting User", color: "#CA8A04", bg: "#FEF9C3", icon: "hourglass-outline" },
  resolved: { label: "Resolved", color: "#059669", bg: "#ECFDF5", icon: "checkmark-circle" },
  closed: { label: "Closed", color: C.textMuted, bg: C.backgroundSecondary, icon: "close-circle" },
};

const CATEGORY_CONFIG: Record<TicketCategory, { label: string; icon: string; color: string }> = {
  booking: { label: "Booking", icon: "calendar-outline", color: "#0284C7" },
  payment: { label: "Payment", icon: "card-outline", color: "#059669" },
  coach_complaint: { label: "Coach", icon: "person-outline", color: "#DC2626" },
  general: { label: "General", icon: "chatbubble-outline", color: "#7C3AED" },
};

const PRIORITY_CONFIG = {
  high: { label: "High", color: "#DC2626" },
  medium: { label: "Medium", color: "#CA8A04" },
  low: { label: "Low", color: "#059669" },
};

type StatusFilter = TicketStatus | "all";

const STATUS_TABS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "open", label: "Open" },
  { key: "in_progress", label: "In Progress" },
  { key: "waiting_user", label: "Waiting" },
  { key: "resolved", label: "Resolved" },
  { key: "closed", label: "Closed" },
];

export default function AdminSupport() {
  const insets = useSafeAreaInsets();
  const { tickets } = useAdmin();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<TicketCategory | "all">("all");
  const topPad = Platform.OS === "web" ? 20 : insets.top;

  const filtered = tickets.filter((t) => {
    const matchStatus = statusFilter === "all" || t.status === statusFilter;
    const matchCategory = categoryFilter === "all" || t.category === categoryFilter;
    return matchStatus && matchCategory;
  });

  const openCount = tickets.filter((t) => t.status === "open").length;
  const inProgressCount = tickets.filter((t) => t.status === "in_progress").length;
  const waitingCount = tickets.filter((t) => t.status === "waiting_user").length;
  const resolvedCount = tickets.filter((t) => t.status === "resolved" || t.status === "closed").length;
  const highPriorityCount = tickets.filter((t) => t.priority === "high" && t.status !== "resolved" && t.status !== "closed").length;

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
          <Text style={styles.headerTitle}>Support Tickets</Text>
          <View style={{ width: 38 }} />
        </View>

        {/* Stats */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: "#FEF2F2" }]}>
            <Text style={[styles.statNum, { color: "#DC2626" }]}>{openCount}</Text>
            <Text style={styles.statLabel}>Open</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#E0F2FE" }]}>
            <Text style={[styles.statNum, { color: "#0284C7" }]}>{inProgressCount}</Text>
            <Text style={styles.statLabel}>In Progress</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#FEF9C3" }]}>
            <Text style={[styles.statNum, { color: "#CA8A04" }]}>{waitingCount}</Text>
            <Text style={styles.statLabel}>Waiting</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#ECFDF5" }]}>
            <Text style={[styles.statNum, { color: "#059669" }]}>{resolvedCount}</Text>
            <Text style={styles.statLabel}>Resolved</Text>
          </View>
          {highPriorityCount > 0 && (
            <View style={[styles.statCard, { backgroundColor: "#FFF1F2" }]}>
              <Text style={[styles.statNum, { color: "#BE123C" }]}>{highPriorityCount}</Text>
              <Text style={styles.statLabel}>🔥 High Priority</Text>
            </View>
          )}
        </ScrollView>

        {/* Status Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {STATUS_TABS.map((tab) => (
            <Pressable
              key={tab.key}
              style={[styles.chip, statusFilter === tab.key && styles.chipActive]}
              onPress={() => { setStatusFilter(tab.key); Haptics.selectionAsync(); }}
            >
              <Text style={[styles.chipText, statusFilter === tab.key && styles.chipTextActive]}>{tab.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Category Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.filterRow, { marginBottom: 16 }]}>
          <Pressable
            style={[styles.catChip, categoryFilter === "all" && styles.catChipActive]}
            onPress={() => { setCategoryFilter("all"); Haptics.selectionAsync(); }}
          >
            <Text style={[styles.catChipText, categoryFilter === "all" && styles.catChipTextActive]}>All Categories</Text>
          </Pressable>
          {(["booking", "payment", "coach_complaint", "general"] as TicketCategory[]).map((cat) => {
            const cc = CATEGORY_CONFIG[cat];
            return (
              <Pressable
                key={cat}
                style={[styles.catChip, categoryFilter === cat && { backgroundColor: cc.color + "20", borderColor: cc.color }]}
                onPress={() => { setCategoryFilter(cat); Haptics.selectionAsync(); }}
              >
                <Ionicons name={cc.icon as any} size={12} color={categoryFilter === cat ? cc.color : C.textMuted} />
                <Text style={[styles.catChipText, categoryFilter === cat && { color: cc.color }]}>{cc.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Tickets List */}
        <Text style={styles.resultsLabel}>{filtered.length} tickets</Text>
        <View style={styles.ticketList}>
          {filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="chatbubble-ellipses-outline" size={48} color={C.border} />
              <Text style={styles.emptyTitle}>No tickets found</Text>
            </View>
          ) : (
            filtered.map((ticket) => {
              const sc = STATUS_CONFIG[ticket.status];
              const cc = CATEGORY_CONFIG[ticket.category];
              const pc = PRIORITY_CONFIG[ticket.priority];
              return (
                <Pressable
                  key={ticket.id}
                  style={({ pressed }) => [styles.ticketCard, pressed && { opacity: 0.85 }]}
                  onPress={() => { Haptics.selectionAsync(); router.push({ pathname: "/admin/support/[id]", params: { id: ticket.id } }); }}
                >
                  <View style={styles.ticketHeader}>
                    <View style={[styles.catIcon, { backgroundColor: cc.color + "20" }]}>
                      <Ionicons name={cc.icon as any} size={14} color={cc.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.ticketSubject} numberOfLines={1}>{ticket.subject}</Text>
                      <Text style={styles.ticketUser}>{ticket.userName}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
                      <Ionicons name={sc.icon as any} size={10} color={sc.color} />
                      <Text style={[styles.statusText, { color: sc.color }]}>{sc.label}</Text>
                    </View>
                  </View>
                  <Text style={styles.ticketDesc} numberOfLines={2}>{ticket.description}</Text>
                  <View style={styles.ticketFooter}>
                    <View style={[styles.priorityChip, { backgroundColor: pc.color + "15" }]}>
                      <Text style={[styles.priorityText, { color: pc.color }]}>{pc.label} Priority</Text>
                    </View>
                    {ticket.assignedTo && (
                      <View style={styles.assignedChip}>
                        <Ionicons name="person-outline" size={10} color={C.textMuted} />
                        <Text style={styles.assignedText}>{ticket.assignedTo}</Text>
                      </View>
                    )}
                    <View style={{ flex: 1 }} />
                    <Text style={styles.ticketMeta}>{ticket.messages.length} msgs</Text>
                    <Ionicons name="chevron-forward" size={14} color={C.border} />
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingBottom: 16, justifyContent: "space-between" },
  backBtn: { width: 38, height: 38, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: C.text },
  statsRow: { paddingHorizontal: 20, gap: 12, marginBottom: 16 },
  statCard: { borderRadius: 14, padding: 14, alignItems: "center", gap: 4, minWidth: 90 },
  statNum: { fontSize: 20, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 10, fontFamily: "Inter_500Medium", color: C.textMuted, textAlign: "center" },
  filterRow: { paddingHorizontal: 20, gap: 8, marginBottom: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: C.backgroundSecondary, borderWidth: 1, borderColor: "transparent" },
  chipActive: { backgroundColor: C.navy + "15", borderColor: C.navy },
  chipText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  chipTextActive: { color: C.navy },
  catChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, backgroundColor: C.backgroundSecondary, borderWidth: 1, borderColor: "transparent", flexDirection: "row", alignItems: "center", gap: 5 },
  catChipActive: { backgroundColor: C.primary + "20", borderColor: C.primary },
  catChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  catChipTextActive: { color: C.primary },
  resultsLabel: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textMuted, paddingHorizontal: 20, marginBottom: 12 },
  ticketList: { paddingHorizontal: 20, gap: 12 },
  emptyState: { alignItems: "center", paddingVertical: 60, gap: 10 },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  ticketCard: { backgroundColor: C.backgroundCard, borderRadius: 16, padding: 16, gap: 12, shadowColor: C.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
  ticketHeader: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  catIcon: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  ticketSubject: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.text },
  ticketUser: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 2 },
  statusBadge: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  statusText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  ticketDesc: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textSecondary, lineHeight: 19 },
  ticketFooter: { flexDirection: "row", alignItems: "center", gap: 8 },
  priorityChip: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  priorityText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  assignedChip: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: C.backgroundSecondary, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  assignedText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  ticketMeta: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
});
