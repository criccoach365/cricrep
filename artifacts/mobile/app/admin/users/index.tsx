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
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "@/constants/colors";
import { useAdmin } from "@/contexts/AdminContext";

const C = colors.light;

type CountryFilter = "All" | "India" | "Australia";
type SortOption = "spent" | "sessions" | "recent" | "name";

export default function AdminUsersList() {
  const insets = useSafeAreaInsets();
  const { platformUsers } = useAdmin();
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState<CountryFilter>("All");
  const [sort, setSort] = useState<SortOption>("spent");
  const [showFlagged, setShowFlagged] = useState(false);
  const topPad = Platform.OS === "web" ? 20 : insets.top;

  const filtered = platformUsers
    .filter((u) => {
      const matchSearch = !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()) || u.city.toLowerCase().includes(search.toLowerCase());
      const matchCountry = country === "All" || u.country === country;
      const matchFlagged = !showFlagged || u.flags.frequentCancellations || u.flags.disputesRaised > 0;
      return matchSearch && matchCountry && matchFlagged;
    })
    .sort((a, b) => {
      if (sort === "spent") return b.totalSpent - a.totalSpent;
      if (sort === "sessions") return b.totalSessions - a.totalSessions;
      if (sort === "recent") return b.lastActive.localeCompare(a.lastActive);
      return a.name.localeCompare(b.name);
    });

  const totalRevenue = platformUsers.reduce((s, u) => s + u.totalSpent, 0);
  const flaggedCount = platformUsers.filter((u) => u.flags.frequentCancellations || u.flags.disputesRaised > 0).length;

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
          <Text style={styles.headerTitle}>User Management</Text>
          <View style={{ width: 38 }} />
        </View>

        {/* Summary Stats */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: "#F3E8FF" }]}>
            <Text style={[styles.statNum, { color: "#7C3AED" }]}>{platformUsers.length}</Text>
            <Text style={styles.statLabel}>Total Users</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#ECFDF5" }]}>
            <Text style={[styles.statNum, { color: "#059669" }]}>₹{Math.round(totalRevenue / 1000)}K</Text>
            <Text style={styles.statLabel}>Total Spent</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#FFFBEB" }]}>
            <Text style={[styles.statNum, { color: "#92400E" }]}>{flaggedCount}</Text>
            <Text style={styles.statLabel}>Flagged Users</Text>
          </View>
        </ScrollView>

        {/* Search */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={C.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, email, or city..."
            placeholderTextColor={C.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={18} color={C.textMuted} />
            </Pressable>
          )}
        </View>

        {/* Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {(["All", "India", "Australia"] as CountryFilter[]).map((c) => (
            <Pressable
              key={c}
              style={[styles.chip, country === c && styles.chipActive]}
              onPress={() => { setCountry(c); Haptics.selectionAsync(); }}
            >
              <Text style={[styles.chipText, country === c && styles.chipTextActive]}>
                {c === "All" ? "🌍 All" : c === "India" ? "🇮🇳 India" : "🇦🇺 Australia"}
              </Text>
            </Pressable>
          ))}
          <View style={styles.chipDivider} />
          <Pressable
            style={[styles.chip, showFlagged && { ...styles.chipActive, borderColor: "#DC2626", backgroundColor: "#FEF2F2" }]}
            onPress={() => { setShowFlagged(!showFlagged); Haptics.selectionAsync(); }}
          >
            <Ionicons name="warning" size={12} color={showFlagged ? "#DC2626" : C.textMuted} />
            <Text style={[styles.chipText, showFlagged && { color: "#DC2626" }]}>Flagged</Text>
          </Pressable>
        </ScrollView>

        {/* Sort */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.filterRow, { marginBottom: 8 }]}>
          <Text style={styles.sortLabel}>Sort:</Text>
          {([
            { key: "spent", label: "Top Spenders" },
            { key: "sessions", label: "Most Sessions" },
            { key: "recent", label: "Recently Active" },
            { key: "name", label: "Name A–Z" },
          ] as { key: SortOption; label: string }[]).map((s) => (
            <Pressable
              key={s.key}
              style={[styles.sortChip, sort === s.key && styles.sortChipActive]}
              onPress={() => { setSort(s.key); Haptics.selectionAsync(); }}
            >
              <Text style={[styles.sortChipText, sort === s.key && styles.sortChipTextActive]}>{s.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* User List */}
        <Text style={styles.resultsLabel}>{filtered.length} users</Text>
        <View style={styles.list}>
          {filtered.map((user) => {
            const hasFlags = user.flags.frequentCancellations || user.flags.disputesRaised > 0;
            const symbol = user.country === "India" ? "₹" : "A$";
            return (
              <Pressable
                key={user.id}
                style={({ pressed }) => [styles.userCard, pressed && { opacity: 0.85 }]}
                onPress={() => { Haptics.selectionAsync(); router.push({ pathname: "/admin/users/[id]", params: { id: user.id } }); }}
              >
                <View style={styles.userCardTop}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{user.name[0]}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Text style={styles.userName}>{user.name}</Text>
                      {hasFlags && (
                        <View style={styles.flagBadge}>
                          <Ionicons name="warning" size={10} color="#92400E" />
                        </View>
                      )}
                    </View>
                    <Text style={styles.userEmail}>{user.email}</Text>
                    <Text style={styles.userMeta}>{user.city}, {user.country}</Text>
                  </View>
                  <View style={{ alignItems: "flex-end", gap: 4 }}>
                    <Text style={styles.userSpent}>{symbol}{user.totalSpent.toLocaleString()}</Text>
                    <Text style={styles.userSessions}>{user.totalSessions} sessions</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={14} color={C.border} />
                </View>
                <View style={styles.userCardFooter}>
                  <View style={styles.methodRow}>
                    {user.paymentMethods.map((m) => (
                      <View key={m} style={styles.methodChip}>
                        <Text style={styles.methodText}>{m}</Text>
                      </View>
                    ))}
                  </View>
                  <Text style={styles.lastActive}>Last active {user.lastActive}</Text>
                </View>
                {hasFlags && (
                  <View style={styles.flagRow}>
                    {user.flags.frequentCancellations && (
                      <View style={styles.flagChip}>
                        <Ionicons name="close-circle-outline" size={12} color="#92400E" />
                        <Text style={styles.flagText}>Frequent cancellations</Text>
                      </View>
                    )}
                    {user.flags.disputesRaised > 0 && (
                      <View style={styles.flagChip}>
                        <Ionicons name="alert-circle-outline" size={12} color="#92400E" />
                        <Text style={styles.flagText}>{user.flags.disputesRaised} dispute(s)</Text>
                      </View>
                    )}
                  </View>
                )}
              </Pressable>
            );
          })}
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
  statCard: { borderRadius: 14, padding: 14, alignItems: "center", gap: 4, minWidth: 100 },
  statNum: { fontSize: 20, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_500Medium", color: C.textMuted },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: C.backgroundCard,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  searchInput: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: C.text },
  filterRow: { paddingHorizontal: 20, gap: 8, marginBottom: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: C.backgroundSecondary, borderWidth: 1, borderColor: "transparent", flexDirection: "row", alignItems: "center", gap: 5 },
  chipActive: { backgroundColor: "#EDF7F1", borderColor: C.primary },
  chipText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  chipTextActive: { color: C.primary },
  chipDivider: { width: 1, backgroundColor: C.border, marginVertical: 4 },
  sortLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.textMuted, alignSelf: "center" },
  sortChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: C.backgroundSecondary },
  sortChipActive: { backgroundColor: C.navy },
  sortChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  sortChipTextActive: { color: "#fff" },
  resultsLabel: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textMuted, paddingHorizontal: 20, marginBottom: 12 },
  list: { paddingHorizontal: 20, gap: 12 },
  userCard: { backgroundColor: C.backgroundCard, borderRadius: 16, padding: 16, gap: 10, shadowColor: C.navy, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
  userCardTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.primary, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  userName: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text },
  userEmail: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
  userMeta: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  userSpent: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.text },
  userSessions: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  userCardFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  methodRow: { flexDirection: "row", gap: 6 },
  methodChip: { backgroundColor: C.backgroundSecondary, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  methodText: { fontSize: 10, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  lastActive: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  flagRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  flagBadge: { width: 16, height: 16, borderRadius: 8, backgroundColor: "#FFFBEB", alignItems: "center", justifyContent: "center" },
  flagChip: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#FEF3C7", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  flagText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: "#92400E" },
});
