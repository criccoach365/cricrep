import { Ionicons } from "@expo/vector-icons";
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
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import type { CoachSpecialty } from "@/contexts/AppContext";

const C = colors.light;

const TIME_SLOTS = [
  "06:00 AM", "07:00 AM", "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM",
  "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM",
  "06:00 PM", "07:00 PM",
];

const DURATIONS = [1, 1.5, 2, 3];

const LOCATIONS_INDIA = [
  "Wankhede Stadium, Mumbai",
  "M. Chinnaswamy Stadium, Bangalore",
  "Eden Gardens, Kolkata",
  "Arun Jaitley Stadium, Delhi",
  "Local Net Practice Area",
];

const LOCATIONS_AUS = [
  "MCG Net Facilities, Melbourne",
  "SCG Practice Nets, Sydney",
  "WACA Training Ground, Perth",
  "Adelaide Oval Nets",
  "Local Cricket Club",
];

function getDates() {
  const dates = [];
  for (let i = 1; i <= 14; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    dates.push(d);
  }
  return dates;
}

function formatDate(date: Date) {
  return date.toISOString().split("T")[0];
}

function formatDateLabel(date: Date) {
  return date.toLocaleDateString("en-AU", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default function BookingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { coaches, bookSession } = useApp();
  const insets = useSafeAreaInsets();

  const coach = coaches.find((c) => c.id === id);

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<number>(1);
  const [selectedSpecialty, setSelectedSpecialty] = useState<CoachSpecialty | null>(
    coach?.specialty[0] ?? null
  );
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const dates = getDates();

  if (!coach) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Coach not found</Text>
      </View>
    );
  }

  const currencySymbol = coach.country === "India" ? "₹" : "A$";
  const locations = coach.country === "India" ? LOCATIONS_INDIA : LOCATIONS_AUS;
  const totalPrice = coach.pricePerHour * selectedDuration;

  const isFormValid =
    selectedDate !== null &&
    selectedTime !== null &&
    selectedSpecialty !== null &&
    selectedLocation !== null;

  const handleBook = async () => {
    if (!isFormValid || !selectedDate || !selectedTime || !selectedSpecialty || !selectedLocation)
      return;

    Alert.alert(
      "Confirm Booking",
      `Book a ${selectedDuration}h ${selectedSpecialty} session with ${coach.name} on ${formatDateLabel(selectedDate)} at ${selectedTime}?\n\nTotal: ${currencySymbol}${totalPrice.toLocaleString()}`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm & Pay",
          onPress: async () => {
            setIsLoading(true);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            try {
              await bookSession({
                coachId: coach.id,
                coachName: coach.name,
                coachAvatar: coach.avatar,
                date: formatDate(selectedDate),
                time: selectedTime,
                duration: selectedDuration,
                specialty: selectedSpecialty,
                location: selectedLocation,
                status: "upcoming",
                totalPrice,
                notes: notes.trim() || undefined,
              });
              Alert.alert(
                "Booking Confirmed!",
                "Your session has been booked successfully. Payment processed by CricCoach.",
                [
                  {
                    text: "View Sessions",
                    onPress: () => {
                      router.replace("/(tabs)/sessions");
                    },
                  },
                ]
              );
            } catch (e) {
              Alert.alert("Error", "Something went wrong. Please try again.");
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingBottom: Platform.OS === "web" ? 34 + 90 : insets.bottom + 90,
        }}
      >
        {/* Coach Summary */}
        <View style={styles.coachSummary}>
          <View style={styles.coachInfo}>
            <Text style={styles.coachName}>{coach.name}</Text>
            <View style={styles.coachMeta}>
              <Ionicons name="location-outline" size={13} color={C.textMuted} />
              <Text style={styles.coachLocation}>
                {coach.location}, {coach.country}
              </Text>
              <Ionicons name="star" size={13} color={C.gold} />
              <Text style={styles.coachRating}>{coach.rating}</Text>
            </View>
          </View>
          <View style={styles.priceBadge}>
            <Text style={styles.priceBadgeValue}>
              {currencySymbol}{coach.pricePerHour.toLocaleString()}
            </Text>
            <Text style={styles.priceBadgeLabel}>/hr</Text>
          </View>
        </View>

        {/* Date Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Date</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.datesRow}>
            {dates.map((date) => {
              const isSelected = selectedDate?.toDateString() === date.toDateString();
              const dayName = date.toLocaleDateString("en-AU", { weekday: "short" });
              const dayNum = date.getDate();
              const month = date.toLocaleDateString("en-AU", { month: "short" });
              return (
                <Pressable
                  key={date.toISOString()}
                  style={[styles.dateCard, isSelected && styles.dateCardActive]}
                  onPress={() => {
                    setSelectedDate(date);
                    Haptics.selectionAsync();
                  }}
                >
                  <Text style={[styles.dateDayName, isSelected && styles.dateTextActive]}>
                    {dayName}
                  </Text>
                  <Text style={[styles.dateDayNum, isSelected && styles.dateTextActive]}>
                    {dayNum}
                  </Text>
                  <Text style={[styles.dateMonth, isSelected && styles.dateTextActiveMuted]}>
                    {month}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Time Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Time</Text>
          <View style={styles.timesGrid}>
            {TIME_SLOTS.map((time) => {
              const isSelected = selectedTime === time;
              return (
                <Pressable
                  key={time}
                  style={[styles.timeSlot, isSelected && styles.timeSlotActive]}
                  onPress={() => {
                    setSelectedTime(time);
                    Haptics.selectionAsync();
                  }}
                >
                  <Text style={[styles.timeText, isSelected && styles.timeTextActive]}>
                    {time}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Duration */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Duration</Text>
          <View style={styles.durationRow}>
            {DURATIONS.map((d) => (
              <Pressable
                key={d}
                style={[
                  styles.durationBtn,
                  selectedDuration === d && styles.durationBtnActive,
                ]}
                onPress={() => {
                  setSelectedDuration(d);
                  Haptics.selectionAsync();
                }}
              >
                <Text style={[styles.durationText, selectedDuration === d && styles.durationTextActive]}>
                  {d}h
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Specialty */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Focus Area</Text>
          <View style={styles.specialtiesGrid}>
            {coach.specialty.map((s) => (
              <Pressable
                key={s}
                style={[
                  styles.specialtyBtn,
                  selectedSpecialty === s && styles.specialtyBtnActive,
                ]}
                onPress={() => {
                  setSelectedSpecialty(s as CoachSpecialty);
                  Haptics.selectionAsync();
                }}
              >
                <Text style={[styles.specialtyBtnText, selectedSpecialty === s && styles.specialtyBtnTextActive]}>
                  {s}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Location */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          <View style={styles.locationsList}>
            {locations.map((loc) => (
              <Pressable
                key={loc}
                style={[
                  styles.locationItem,
                  selectedLocation === loc && styles.locationItemActive,
                ]}
                onPress={() => {
                  setSelectedLocation(loc);
                  Haptics.selectionAsync();
                }}
              >
                <Ionicons
                  name="location-outline"
                  size={16}
                  color={selectedLocation === loc ? C.primary : C.textMuted}
                />
                <Text style={[styles.locationText, selectedLocation === loc && styles.locationTextActive]}>
                  {loc}
                </Text>
                {selectedLocation === loc && (
                  <Ionicons name="checkmark-circle" size={18} color={C.primary} />
                )}
              </Pressable>
            ))}
          </View>
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notes (Optional)</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="What would you like to focus on? Any specific areas or techniques..."
            placeholderTextColor={C.textMuted}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Pricing Info */}
        <View style={styles.pricingCard}>
          <View style={styles.pricingRow}>
            <Text style={styles.pricingLabel}>
              {currencySymbol}{coach.pricePerHour.toLocaleString()} × {selectedDuration}h
            </Text>
            <Text style={styles.pricingValue}>
              {currencySymbol}{totalPrice.toLocaleString()}
            </Text>
          </View>
          <View style={styles.pricingRow}>
            <Text style={styles.pricingLabel}>Platform fee</Text>
            <Text style={styles.pricingValue}>Free</Text>
          </View>
          <View style={styles.pricingDivider} />
          <View style={styles.pricingRow}>
            <Text style={styles.pricingTotal}>Total</Text>
            <Text style={styles.pricingTotalValue}>
              {currencySymbol}{totalPrice.toLocaleString()}
            </Text>
          </View>
          <View style={styles.paymentInfo}>
            <Ionicons name="shield-checkmark" size={14} color={C.success} />
            <Text style={styles.paymentInfoText}>
              Secure payment. Coach paid by CricCoach after session.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Book Button */}
      <View
        style={[
          styles.footer,
          { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 10 },
        ]}
      >
        <Pressable
          style={({ pressed }) => [
            styles.bookBtn,
            !isFormValid && styles.bookBtnDisabled,
            pressed && { opacity: 0.85 },
          ]}
          onPress={handleBook}
          disabled={!isFormValid || isLoading}
        >
          <Ionicons name="card" size={20} color="#fff" />
          <Text style={styles.bookBtnText}>
            {isLoading
              ? "Processing..."
              : isFormValid
              ? `Pay ${currencySymbol}${totalPrice.toLocaleString()}`
              : "Select date, time & location"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  notFoundText: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: C.textMuted,
  },
  coachSummary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.backgroundCard,
    margin: 16,
    borderRadius: 14,
    padding: 16,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  coachInfo: {
    gap: 6,
  },
  coachName: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  coachMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  coachLocation: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
    marginRight: 8,
  },
  coachRating: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: C.gold,
  },
  priceBadge: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 1,
  },
  priceBadgeValue: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  priceBadgeLabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: C.text,
    marginBottom: 12,
  },
  datesRow: {
    gap: 10,
    paddingRight: 4,
  },
  dateCard: {
    alignItems: "center",
    backgroundColor: C.backgroundCard,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: C.border,
    gap: 2,
    minWidth: 62,
  },
  dateCardActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  dateDayName: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: C.textMuted,
    textTransform: "uppercase",
  },
  dateDayNum: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  dateMonth: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
  },
  dateTextActive: {
    color: "#fff",
  },
  dateTextActiveMuted: {
    color: "rgba(255,255,255,0.75)",
  },
  timesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  timeSlot: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.backgroundCard,
  },
  timeSlotActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  timeText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: C.textSecondary,
  },
  timeTextActive: {
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
  },
  durationRow: {
    flexDirection: "row",
    gap: 10,
  },
  durationBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.backgroundCard,
    alignItems: "center",
  },
  durationBtnActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  durationText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: C.textSecondary,
  },
  durationTextActive: {
    color: "#fff",
  },
  specialtiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  specialtyBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.backgroundCard,
  },
  specialtyBtnActive: {
    backgroundColor: "#EDF7F1",
    borderColor: C.primary,
  },
  specialtyBtnText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: C.textSecondary,
  },
  specialtyBtnTextActive: {
    color: C.primary,
    fontFamily: "Inter_600SemiBold",
  },
  locationsList: {
    gap: 8,
  },
  locationItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: C.backgroundCard,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  locationItemActive: {
    borderColor: C.primary,
    backgroundColor: "#EDF7F1",
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: C.textSecondary,
  },
  locationTextActive: {
    color: C.primary,
    fontFamily: "Inter_600SemiBold",
  },
  notesInput: {
    backgroundColor: C.backgroundCard,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: C.text,
    borderWidth: 1,
    borderColor: C.border,
    minHeight: 90,
    textAlignVertical: "top",
  },
  pricingCard: {
    backgroundColor: C.backgroundCard,
    margin: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    gap: 10,
  },
  pricingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pricingLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
  },
  pricingValue: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: C.text,
  },
  pricingDivider: {
    height: 1,
    backgroundColor: C.border,
  },
  pricingTotal: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  pricingTotalValue: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: C.primary,
  },
  paymentInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  paymentInfoText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
    flex: 1,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: C.backgroundCard,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  bookBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingVertical: 16,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  bookBtnDisabled: {
    backgroundColor: C.textMuted,
    shadowOpacity: 0,
  },
  bookBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
});
