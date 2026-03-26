import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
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
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import {
  useAvailability,
  ALL_TIME_SLOTS,
  DAY_NAMES,
  type Day,
  type WeeklySchedule,
} from "@/contexts/AvailabilityContext";

const C = colors.light;
const ADMIN_EMAILS = ["raj@example.com"];

const DAY_LABELS: Record<Day, string> = {
  Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday",
  Fri: "Friday", Sat: "Saturday", Sun: "Sunday",
};

export default function CoachAvailabilityScreen() {
  const insets = useSafeAreaInsets();
  const { coaches } = useApp();
  const { user: authUser } = useAuth();
  const { getSchedule, saveSchedule } = useAvailability();

  const isAdmin = ADMIN_EMAILS.includes(authUser?.email ?? "");
  const isCoach = authUser?.role === "coach" && !isAdmin;
  const myCoachId = authUser?.coachId ?? coaches[0]?.id ?? "c1";

  const [selectedCoachId, setSelectedCoachId] = useState(isCoach ? myCoachId : coaches[0]?.id ?? "c1");
  const [selectedDay, setSelectedDay] = useState<Day>("Mon");
  const [schedule, setSchedule] = useState<WeeklySchedule>(() => getSchedule(isCoach ? myCoachId : coaches[0]?.id ?? "c1"));
  const [isSaving, setIsSaving] = useState(false);
  const topPad = Platform.OS === "web" ? 60 : insets.top;

  useEffect(() => {
    setSchedule(getSchedule(selectedCoachId));
  }, [selectedCoachId]);

  const daySchedule = schedule[selectedDay];

  const toggleDayAvailability = () => {
    Haptics.selectionAsync();
    setSchedule((prev) => ({
      ...prev,
      [selectedDay]: {
        isAvailable: !prev[selectedDay].isAvailable,
        slots: !prev[selectedDay].isAvailable
          ? ALL_TIME_SLOTS.filter((_, i) => i >= 3 && i <= 9)
          : prev[selectedDay].slots,
      },
    }));
  };

  const toggleSlot = (slot: string) => {
    Haptics.selectionAsync();
    setSchedule((prev) => {
      const current = prev[selectedDay].slots;
      const updated = current.includes(slot)
        ? current.filter((s) => s !== slot)
        : [...current, slot].sort(
            (a, b) => ALL_TIME_SLOTS.indexOf(a) - ALL_TIME_SLOTS.indexOf(b)
          );
      return { ...prev, [selectedDay]: { ...prev[selectedDay], slots: updated } };
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await saveSchedule(selectedCoachId, schedule);
    setIsSaving(false);
    const coach = coaches.find((c) => c.id === selectedCoachId);
    Alert.alert(
      "Availability Saved",
      `${coach?.name ?? "Coach"}'s schedule has been updated. Students will now only see these time slots when booking.`,
      [{ text: "Done", onPress: () => router.back() }]
    );
  };

  const availableCount = Object.values(schedule).filter((d) => d.isAvailable).length;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 60 : insets.bottom + 80 }}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: topPad + 8 }]}>
          <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="arrow-back" size={22} color={C.text} />
          </Pressable>
          <View style={styles.headerMid}>
            <Text style={styles.headerTitle}>Manage Availability</Text>
            <Text style={styles.headerSub}>{availableCount} of 7 days open</Text>
          </View>
          <View style={styles.headerRight}>
            <Ionicons name="calendar-outline" size={22} color={C.primary} />
          </View>
        </View>

        {/* Info Banner */}
        <View style={styles.infoBanner}>
          <Ionicons name="information-circle-outline" size={16} color="#0284C7" />
          <Text style={styles.infoBannerText}>
            {isCoach
              ? "Students can only book the time slots you mark as available. Unavailable days are hidden from the booking screen."
              : "Manage any coach's weekly availability. Changes take effect immediately for student booking."}
          </Text>
        </View>

        {/* Coach Selector — admin only */}
        {isAdmin ? (
          <>
            <Text style={styles.sectionLabel}>Select Coach</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.coachRow}
            >
              {coaches.map((coach) => {
                const active = coach.id === selectedCoachId;
                return (
                  <Pressable
                    key={coach.id}
                    style={[styles.coachChip, active && styles.coachChipActive]}
                    onPress={() => { setSelectedCoachId(coach.id); Haptics.selectionAsync(); }}
                  >
                    <Text style={[styles.coachChipText, active && styles.coachChipTextActive]} numberOfLines={1}>
                      {coach.name.split(" ")[0]}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </>
        ) : (
          /* Coach sees only their own name + a locked badge */
          <View style={styles.myCoachBanner}>
            <View style={styles.myCoachLeft}>
              <View style={styles.myCoachAvatar}>
                <Ionicons name="person" size={18} color={C.primary} />
              </View>
              <View>
                <Text style={styles.myCoachName}>{authUser?.name ?? "My Schedule"}</Text>
                <Text style={styles.myCoachSub}>Your personal availability</Text>
              </View>
            </View>
            <View style={styles.myCoachLock}>
              <Ionicons name="lock-closed" size={13} color={C.textMuted} />
            </View>
          </View>
        )}

        {/* Day Tabs */}
        <Text style={styles.sectionLabel}>Select Day</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dayTabsRow}
        >
          {DAY_NAMES.map((day) => {
            const active = selectedDay === day;
            const isAvail = schedule[day].isAvailable;
            const slotCount = schedule[day].slots.length;
            return (
              <Pressable
                key={day}
                style={[styles.dayTab, active && styles.dayTabActive, !isAvail && styles.dayTabOff]}
                onPress={() => { setSelectedDay(day); Haptics.selectionAsync(); }}
              >
                <Text style={[styles.dayTabLabel, active && styles.dayTabLabelActive, !isAvail && styles.dayTabLabelOff]}>
                  {day}
                </Text>
                {isAvail ? (
                  <View style={[styles.dayTabDot, active && styles.dayTabDotActive]}>
                    <Text style={[styles.dayTabDotText, active && styles.dayTabDotTextActive]}>{slotCount}</Text>
                  </View>
                ) : (
                  <Ionicons name="close-circle" size={14} color={active ? "#fff" : C.textMuted} />
                )}
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Day Config Panel */}
        <View style={styles.dayPanel}>
          {/* Day Toggle */}
          <View style={styles.dayToggleRow}>
            <View style={styles.dayToggleLeft}>
              <Text style={styles.dayToggleTitle}>{DAY_LABELS[selectedDay]}</Text>
              <Text style={styles.dayToggleSub}>
                {daySchedule.isAvailable
                  ? `${daySchedule.slots.length} slot${daySchedule.slots.length === 1 ? "" : "s"} available`
                  : "Not accepting bookings"}
              </Text>
            </View>
            <Pressable
              style={[styles.toggleBtn, daySchedule.isAvailable && styles.toggleBtnActive]}
              onPress={toggleDayAvailability}
            >
              <View style={[styles.toggleKnob, daySchedule.isAvailable && styles.toggleKnobActive]} />
            </Pressable>
          </View>

          {/* Time Slots */}
          {daySchedule.isAvailable ? (
            <>
              <Text style={styles.slotsSectionTitle}>Available Time Slots</Text>
              <Text style={styles.slotsSectionSub}>Tap to toggle which slots students can book</Text>
              <View style={styles.slotsGrid}>
                {ALL_TIME_SLOTS.map((slot) => {
                  const isSelected = daySchedule.slots.includes(slot);
                  const hour = parseInt(slot.split(":")[0], 10);
                  const isPM = slot.includes("PM");
                  const h24 = isPM && hour !== 12 ? hour + 12 : !isPM && hour === 12 ? 0 : hour;
                  const isPeak = h24 >= 17 && h24 <= 20;
                  const isMorning = h24 < 12;
                  return (
                    <Pressable
                      key={slot}
                      style={[
                        styles.slotBtn,
                        isSelected && styles.slotBtnActive,
                        !isSelected && isPeak && styles.slotBtnPeak,
                      ]}
                      onPress={() => toggleSlot(slot)}
                    >
                      {isPeak && !isSelected && (
                        <Ionicons name="flash" size={9} color="#F59E0B" />
                      )}
                      {isMorning && !isSelected && (
                        <Ionicons name="sunny-outline" size={9} color={C.textMuted} />
                      )}
                      {isSelected && (
                        <Ionicons name="checkmark" size={10} color="#fff" />
                      )}
                      <Text style={[styles.slotText, isSelected && styles.slotTextActive]}>{slot}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <View style={styles.slotLegend}>
                <View style={styles.legendItem}>
                  <Ionicons name="flash" size={12} color="#F59E0B" />
                  <Text style={styles.legendText}>Peak (+20% surge)</Text>
                </View>
                <View style={styles.legendItem}>
                  <Ionicons name="sunny-outline" size={12} color={C.textMuted} />
                  <Text style={styles.legendText}>Morning off-peak</Text>
                </View>
              </View>
            </>
          ) : (
            <View style={styles.dayOffMessage}>
              <Ionicons name="moon-outline" size={36} color={C.border} />
              <Text style={styles.dayOffTitle}>Day Off</Text>
              <Text style={styles.dayOffSub}>
                Toggle the switch above to open {DAY_LABELS[selectedDay]} for bookings
              </Text>
            </View>
          )}
        </View>

        {/* Weekly Summary */}
        <Text style={styles.sectionLabel}>Weekly Summary</Text>
        <View style={styles.summaryGrid}>
          {DAY_NAMES.map((day) => {
            const ds = schedule[day];
            return (
              <View key={day} style={[styles.summaryCard, !ds.isAvailable && styles.summaryCardOff]}>
                <Text style={[styles.summaryCardDay, !ds.isAvailable && styles.summaryCardDayOff]}>{day}</Text>
                {ds.isAvailable ? (
                  <>
                    <Text style={styles.summaryCardCount}>{ds.slots.length}</Text>
                    <Text style={styles.summaryCardLabel}>slots</Text>
                  </>
                ) : (
                  <Ionicons name="close" size={20} color={C.textMuted} />
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Save Footer */}
      <View style={[styles.footer, { paddingBottom: Platform.OS === "web" ? 24 : insets.bottom + 10 }]}>
        <Pressable
          style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.9 }, isSaving && { opacity: 0.7 }]}
          onPress={handleSave}
          disabled={isSaving}
        >
          <Ionicons name="save-outline" size={20} color="#fff" />
          <Text style={styles.saveBtnText}>{isSaving ? "Saving..." : "Save Availability"}</Text>
        </Pressable>
      </View>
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
    gap: 12,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: C.backgroundCard, alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: C.border,
  },
  headerMid: { flex: 1 },
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: C.text },
  headerSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 2 },
  headerRight: { width: 40, alignItems: "center" },
  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: "#E0F2FE",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#BAE6FD",
  },
  infoBannerText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", color: "#0369A1", lineHeight: 18 },
  sectionLabel: {
    fontSize: 15, fontFamily: "Inter_700Bold", color: C.text,
    paddingHorizontal: 20, marginBottom: 10,
  },
  coachRow: { paddingHorizontal: 20, gap: 8, marginBottom: 24 },
  coachChip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: C.backgroundCard, borderWidth: 1.5, borderColor: C.border,
    maxWidth: 120,
  },
  coachChipActive: { backgroundColor: C.primary, borderColor: C.primary },
  coachChipText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text },
  coachChipTextActive: { color: "#fff" },
  myCoachBanner: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    marginHorizontal: 20, marginBottom: 24, backgroundColor: "#EDF7F1",
    borderRadius: 14, padding: 14, borderWidth: 1.5, borderColor: "#B6DEC8",
  },
  myCoachLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  myCoachAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "#fff", alignItems: "center", justifyContent: "center",
    borderWidth: 1.5, borderColor: "#B6DEC8",
  },
  myCoachName: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.primary },
  myCoachSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#2E7D5A", marginTop: 1 },
  myCoachLock: {
    width: 28, height: 28, borderRadius: 8, backgroundColor: "#fff",
    alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#B6DEC8",
  },
  dayTabsRow: { paddingHorizontal: 20, gap: 8, marginBottom: 16 },
  dayTab: {
    alignItems: "center", paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 14, backgroundColor: C.backgroundCard, gap: 4,
    borderWidth: 1.5, borderColor: C.border, minWidth: 54,
  },
  dayTabActive: { backgroundColor: C.primary, borderColor: C.primary },
  dayTabOff: { opacity: 0.6 },
  dayTabLabel: { fontSize: 13, fontFamily: "Inter_700Bold", color: C.text },
  dayTabLabelActive: { color: "#fff" },
  dayTabLabelOff: { color: C.textMuted },
  dayTabDot: {
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: "#EDF7F1", alignItems: "center", justifyContent: "center",
  },
  dayTabDotActive: { backgroundColor: "rgba(255,255,255,0.25)" },
  dayTabDotText: { fontSize: 10, fontFamily: "Inter_700Bold", color: C.primary },
  dayTabDotTextActive: { color: "#fff" },
  dayPanel: {
    marginHorizontal: 20, backgroundColor: C.backgroundCard, borderRadius: 20,
    padding: 20, marginBottom: 24, borderWidth: 1, borderColor: C.border,
  },
  dayToggleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  dayToggleLeft: { flex: 1 },
  dayToggleTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.text },
  dayToggleSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 2 },
  toggleBtn: {
    width: 50, height: 28, borderRadius: 14, backgroundColor: C.border,
    justifyContent: "center", paddingHorizontal: 3,
  },
  toggleBtnActive: { backgroundColor: C.primary },
  toggleKnob: { width: 22, height: 22, borderRadius: 11, backgroundColor: "#fff" },
  toggleKnobActive: { alignSelf: "flex-end" },
  slotsSectionTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text, marginBottom: 4 },
  slotsSectionSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted, marginBottom: 14 },
  slotsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  slotBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
    backgroundColor: C.background, borderWidth: 1.5, borderColor: C.border,
  },
  slotBtnActive: { backgroundColor: C.primary, borderColor: C.primary },
  slotBtnPeak: { borderColor: "#F59E0B", backgroundColor: "#FFFBEB" },
  slotText: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.text },
  slotTextActive: { color: "#fff" },
  slotLegend: { flexDirection: "row", gap: 16, marginTop: 14 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendText: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  dayOffMessage: { alignItems: "center", paddingVertical: 32, gap: 10 },
  dayOffTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.textMuted },
  dayOffSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textMuted, textAlign: "center", lineHeight: 18 },
  summaryGrid: {
    flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 20, gap: 10, marginBottom: 24,
  },
  summaryCard: {
    width: "13%", flexGrow: 1,
    backgroundColor: "#EDF7F1", borderRadius: 12, padding: 10,
    alignItems: "center", gap: 2, minWidth: 40,
  },
  summaryCardOff: { backgroundColor: C.backgroundCard },
  summaryCardDay: { fontSize: 11, fontFamily: "Inter_700Bold", color: C.primary },
  summaryCardDayOff: { color: C.textMuted },
  summaryCardCount: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.text },
  summaryCardLabel: { fontSize: 9, fontFamily: "Inter_400Regular", color: C.textMuted },
  footer: {
    paddingHorizontal: 20, paddingTop: 12,
    backgroundColor: C.background, borderTopWidth: 1, borderTopColor: C.border,
  },
  saveBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10,
    backgroundColor: C.primary, borderRadius: 16, paddingVertical: 17,
    shadowColor: C.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, shadowRadius: 10, elevation: 5,
  },
  saveBtnText: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
});
