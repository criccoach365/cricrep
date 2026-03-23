import { Ionicons } from "@expo/vector-icons";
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
import { SessionCard } from "@/components/SessionCard";
import colors from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";

const C = colors.light;

type Tab = "upcoming" | "history";

export default function SessionsScreen() {
  const insets = useSafeAreaInsets();
  const { sessions, cancelSession } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>("upcoming");

  const upcomingSessions = sessions.filter(
    (s) => s.status === "upcoming" || s.status === "in-progress"
  );
  const historySessions = sessions.filter(
    (s) => s.status === "completed" || s.status === "cancelled"
  );

  const displayedSessions =
    activeTab === "upcoming" ? upcomingSessions : historySessions;

  const handleCancel = (sessionId: string) => {
    Alert.alert(
      "Cancel Session",
      "Are you sure you want to cancel this session? Cancellation fees may apply.",
      [
        { text: "Keep Session", style: "cancel" },
        {
          text: "Cancel Session",
          style: "destructive",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await cancelSession(sessionId);
          },
        },
      ]
    );
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const totalSpent = historySessions
    .filter((s) => s.status === "completed")
    .reduce((acc, s) => acc + s.totalPrice, 0);

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: Platform.OS === "web" ? 34 + 84 : 100,
        }}
        contentInsetAdjustmentBehavior="automatic"
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: topPad + 12 }]}>
          <Text style={styles.title}>My Sessions</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{sessions.filter(s => s.status === "completed").length}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{upcomingSessions.length}</Text>
              <Text style={styles.statLabel}>Upcoming</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>A${totalSpent}</Text>
              <Text style={styles.statLabel}>Total Spent</Text>
            </View>
          </View>
        </View>

        {/* Tab Switcher */}
        <View style={styles.tabContainer}>
          <Pressable
            style={[styles.tab, activeTab === "upcoming" && styles.tabActive]}
            onPress={() => {
              setActiveTab("upcoming");
              Haptics.selectionAsync();
            }}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "upcoming" && styles.tabTextActive,
              ]}
            >
              Upcoming
            </Text>
            {upcomingSessions.length > 0 && (
              <View style={[styles.badge, activeTab === "upcoming" && styles.badgeActive]}>
                <Text style={[styles.badgeText, activeTab === "upcoming" && styles.badgeTextActive]}>
                  {upcomingSessions.length}
                </Text>
              </View>
            )}
          </Pressable>
          <Pressable
            style={[styles.tab, activeTab === "history" && styles.tabActive]}
            onPress={() => {
              setActiveTab("history");
              Haptics.selectionAsync();
            }}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "history" && styles.tabTextActive,
              ]}
            >
              History
            </Text>
          </Pressable>
        </View>

        {/* Sessions List */}
        <View style={styles.listContainer}>
          {displayedSessions.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={52} color={C.border} />
              <Text style={styles.emptyTitle}>
                {activeTab === "upcoming"
                  ? "No upcoming sessions"
                  : "No session history"}
              </Text>
              <Text style={styles.emptySubtitle}>
                {activeTab === "upcoming"
                  ? "Book a session with a coach to get started"
                  : "Your completed sessions will appear here"}
              </Text>
            </View>
          ) : (
            displayedSessions.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                onCancel={
                  session.status === "upcoming"
                    ? () => handleCancel(session.id)
                    : undefined
                }
              />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: C.backgroundCard,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
  },
  statDivider: {
    width: 1,
    backgroundColor: C.border,
    marginVertical: 4,
  },
  tabContainer: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: C.backgroundSecondary,
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: C.backgroundCard,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: C.textMuted,
  },
  tabTextActive: {
    color: C.text,
  },
  badge: {
    backgroundColor: C.backgroundSecondary,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
    minWidth: 22,
    alignItems: "center",
  },
  badgeActive: {
    backgroundColor: C.primary,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    color: C.textMuted,
  },
  badgeTextActive: {
    color: "#fff",
  },
  listContainer: {
    paddingHorizontal: 20,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: C.textSecondary,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
    textAlign: "center",
    maxWidth: 240,
  },
});
