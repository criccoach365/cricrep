import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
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
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import colors from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import type { CoachSpecialty } from "@/contexts/AppContext";
import { useAvailability } from "@/contexts/AvailabilityContext";
import {
  TIERS,
  ADD_ONS,
  getMultipliers,
  calculatePrice,
  getDemandLevel,
  fmt,
} from "@/utils/pricing";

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
  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default function BookingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { coaches, bookSession } = useApp();
  const { isDateAvailable, getSlotsForDate } = useAvailability();
  const insets = useSafeAreaInsets();

  const coach = coaches.find((c) => c.id === id);

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<number>(1);
  const [selectedSpecialty, setSelectedSpecialty] = useState<CoachSpecialty | null>(
    coach?.specialty[0] ?? null
  );
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);

  const dates = getDates();

  const tierInfo = coach ? TIERS[coach.tier] : null;
  const locations = LOCATIONS_INDIA;

  const demandLevel = useMemo(
    () => getDemandLevel(id ?? "", selectedTime, selectedDate),
    [id, selectedTime, selectedDate]
  );

  const multipliers = useMemo(
    () =>
      coach
        ? getMultipliers(
            selectedTime,
            selectedDate,
            selectedLocation,
            coach.rating,
            demandLevel
          )
        : [],
    [coach, selectedTime, selectedDate, selectedLocation, demandLevel]
  );

  const breakdown = useMemo(
    () =>
      coach
        ? calculatePrice(
            coach.tier,
            selectedDuration,
            multipliers,
            selectedAddOns
          )
        : null,
    [coach, selectedDuration, multipliers, selectedAddOns]
  );

  if (!coach || !tierInfo || !breakdown) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Coach not found</Text>
      </View>
    );
  }

  const toggleAddOn = (id: string) => {
    Haptics.selectionAsync();
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  const isFormValid =
    selectedDate !== null &&
    selectedTime !== null &&
    selectedSpecialty !== null &&
    selectedLocation !== null;

  const combinedMultiplier = multipliers.reduce((acc, m) => acc * m.value, 1);
  const surgeMultipliers = multipliers.filter((m) => m.type === "surge");

  const handleBook = async () => {
    if (!isFormValid || !selectedDate || !selectedTime || !selectedSpecialty || !selectedLocation) return;

    Alert.alert(
      "Confirm Booking",
      `${selectedDuration}h with ${coach.name}\n${formatDateLabel(selectedDate)} at ${selectedTime}\n\nTotal: ${breakdown.currencySymbol}${breakdown.total.toLocaleString()}\nCoach receives: ${breakdown.currencySymbol}${(breakdown.total - breakdown.commission).toLocaleString()}`,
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
                coachTier: coach.tier,
                date: formatDate(selectedDate),
                time: selectedTime,
                duration: selectedDuration,
                specialty: selectedSpecialty,
                location: selectedLocation,
                status: "upcoming",
                basePrice: breakdown.tierBase,
                addOnsTotal: breakdown.addOnsTotal,
                surgeMultiplier: combinedMultiplier,
                commission: breakdown.commission,
                totalPrice: breakdown.total,
                addOnIds: selectedAddOns,
                notes: notes.trim() || undefined,
              });
              Alert.alert(
                "Booking Confirmed!",
                `Payment of ${breakdown.currencySymbol}${breakdown.total.toLocaleString()} processed. Coach will receive ${breakdown.currencySymbol}${(breakdown.total - breakdown.commission).toLocaleString()} after the session.`,
                [{ text: "View Sessions", onPress: () => router.replace("/(tabs)/sessions") }]
              );
            } catch {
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
        {/* Coach Summary + Tier */}
        <View style={styles.coachSummary}>
          <View style={styles.coachInfo}>
            <View style={styles.coachNameRow}>
              <Text style={styles.coachName}>{coach.name}</Text>
              <View style={[styles.tierBadge, { backgroundColor: tierInfo.bg }]}>
                <Text style={[styles.tierBadgeText, { color: tierInfo.color }]}>
                  {tierInfo.label} · {tierInfo.description}
                </Text>
              </View>
            </View>
            <View style={styles.coachMeta}>
              <Ionicons name="location-outline" size={13} color={C.textMuted} />
              <Text style={styles.coachLocation}>{coach.location}, {coach.country}</Text>
              <Ionicons name="star" size={13} color={C.gold} />
              <Text style={styles.coachRating}>{coach.rating}</Text>
            </View>
          </View>
          <View>
            <Text style={styles.baseLabel}>Base rate</Text>
            <Text style={styles.basePriceValue}>
              ₹{tierInfo.base.toLocaleString("en-IN")}/hr
            </Text>
          </View>
        </View>

        {/* Live Surge Indicator */}
        {breakdown.surgeActive && (
          <View style={styles.surgeAlert}>
            <View style={styles.surgeAlertLeft}>
              <Ionicons name="flash" size={16} color="#F59E0B" />
              <View>
                <Text style={styles.surgeAlertTitle}>
                  Surge Pricing Active · {combinedMultiplier.toFixed(2)}×
                </Text>
                <Text style={styles.surgeAlertSub}>
                  {surgeMultipliers.map((m) => m.reason).join("  ·  ")}
                </Text>
              </View>
            </View>
            <Text style={styles.surgeAlertRate}>
              {breakdown.currencySymbol}{breakdown.finalHourlyRate}/hr
            </Text>
          </View>
        )}

        {demandLevel === "low" && !breakdown.surgeActive && (
          <View style={styles.discountAlert}>
            <Ionicons name="trending-down" size={16} color={C.primary} />
            <Text style={styles.discountAlertText}>
              Off-peak discount applied — save 15%!
            </Text>
          </View>
        )}

        {/* Date */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Date</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.datesRow}>
            {dates.map((date) => {
              const isSelected = selectedDate?.toDateString() === date.toDateString();
              const unavailable = !isDateAvailable(coach.id, date);
              const dayName = date.toLocaleDateString("en-IN", { weekday: "short" });
              const dayNum = date.getDate();
              const month = date.toLocaleDateString("en-IN", { month: "short" });
              const isWeekend = date.getDay() === 0 || date.getDay() === 6;
              return (
                <Pressable
                  key={date.toISOString()}
                  style={[
                    styles.dateCard,
                    isSelected && styles.dateCardActive,
                    unavailable && styles.dateCardUnavailable,
                  ]}
                  onPress={() => {
                    if (unavailable) return;
                    setSelectedDate(date);
                    setSelectedTime(null);
                    Haptics.selectionAsync();
                  }}
                >
                  <Text style={[styles.dateDayName, isSelected && styles.dateTextActive, unavailable && styles.dateTextUnavailable]}>{dayName}</Text>
                  <Text style={[styles.dateDayNum, isSelected && styles.dateTextActive, unavailable && styles.dateTextUnavailable]}>{dayNum}</Text>
                  <Text style={[styles.dateMonth, isSelected && styles.dateTextActiveMuted, unavailable && styles.dateTextUnavailable]}>{month}</Text>
                  {unavailable ? (
                    <Ionicons name="close" size={10} color={C.border} />
                  ) : isWeekend ? (
                    <View style={[styles.weekendDot, isSelected && styles.weekendDotActive]} />
                  ) : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Time */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitle}>Select Time</Text>
            {selectedDate && (
              <View style={styles.availBadge}>
                <Ionicons name="checkmark-circle" size={12} color={C.primary} />
                <Text style={styles.availBadgeText}>
                  {getSlotsForDate(coach.id, selectedDate).length} slots available
                </Text>
              </View>
            )}
          </View>
          {!selectedDate ? (
            <View style={styles.noDateHint}>
              <Ionicons name="calendar-outline" size={20} color={C.border} />
              <Text style={styles.noDateHintText}>Pick a date above to see available times</Text>
            </View>
          ) : getSlotsForDate(coach.id, selectedDate).length === 0 ? (
            <View style={styles.noDateHint}>
              <Ionicons name="time-outline" size={20} color={C.border} />
              <Text style={styles.noDateHintText}>No slots available on this day — try another date</Text>
            </View>
          ) : (
            <>
              <View style={styles.timesGrid}>
                {getSlotsForDate(coach.id, selectedDate).map((time) => {
                  const isSelected = selectedTime === time;
                  const hour = parseInt(time.split(":")[0], 10);
                  const isPM = time.includes("PM");
                  const h24 = isPM && hour !== 12 ? hour + 12 : (!isPM && hour === 12 ? 0 : hour);
                  const isPeak = h24 >= 17 && h24 <= 20;
                  return (
                    <Pressable
                      key={time}
                      style={[styles.timeSlot, isSelected && styles.timeSlotActive, isPeak && !isSelected && styles.timeSlotPeak]}
                      onPress={() => { setSelectedTime(time); Haptics.selectionAsync(); }}
                    >
                      {isPeak && (
                        <Ionicons name="flash" size={9} color={isSelected ? "#fff" : "#F59E0B"} />
                      )}
                      <Text style={[styles.timeText, isSelected && styles.timeTextActive]}>{time}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <View style={styles.timeLegend}>
                <Ionicons name="flash" size={11} color="#F59E0B" />
                <Text style={styles.timeLegendText}>Peak hours (+20%)</Text>
              </View>
            </>
          )}
        </View>

        {/* Duration */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Duration</Text>
          <View style={styles.durationRow}>
            {DURATIONS.map((d) => {
              const price = breakdown ? Math.round(breakdown.finalHourlyRate * d) : 0;
              return (
                <Pressable
                  key={d}
                  style={[styles.durationBtn, selectedDuration === d && styles.durationBtnActive]}
                  onPress={() => { setSelectedDuration(d); Haptics.selectionAsync(); }}
                >
                  <Text style={[styles.durationText, selectedDuration === d && styles.durationTextActive]}>{d}h</Text>
                  <Text style={[styles.durationPrice, selectedDuration === d && styles.durationPriceActive]}>
                    {breakdown.currencySymbol}{price.toLocaleString()}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Specialty */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Focus Area</Text>
          <View style={styles.row}>
            {coach.specialty.map((s) => (
              <Pressable
                key={s}
                style={[styles.chipBtn, selectedSpecialty === s && styles.chipBtnActive]}
                onPress={() => { setSelectedSpecialty(s as CoachSpecialty); Haptics.selectionAsync(); }}
              >
                <Text style={[styles.chipBtnText, selectedSpecialty === s && styles.chipBtnTextActive]}>{s}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Location */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          <View style={styles.locationsList}>
            {locations.map((loc) => {
              const metroList = ["Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad", "Kolkata"];
              const isMetro = metroList.some((c) => loc.includes(c));
              return (
                <Pressable
                  key={loc}
                  style={[styles.locationItem, selectedLocation === loc && styles.locationItemActive]}
                  onPress={() => { setSelectedLocation(loc); Haptics.selectionAsync(); }}
                >
                  <Ionicons name="location-outline" size={16} color={selectedLocation === loc ? C.primary : C.textMuted} />
                  <View style={styles.locationInfo}>
                    <Text style={[styles.locationText, selectedLocation === loc && styles.locationTextActive]}>
                      {loc}
                    </Text>
                    {isMetro && (
                      <View style={styles.metroChip}>
                        <Text style={styles.metroChipText}>Metro +25%</Text>
                      </View>
                    )}
                  </View>
                  {selectedLocation === loc && (
                    <Ionicons name="checkmark-circle" size={18} color={C.primary} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Add-Ons */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Add-Ons</Text>
          <Text style={styles.sectionSubtitle}>Enhance your session with optional extras</Text>
          <View style={styles.addOnsList}>
            {ADD_ONS.map((addon) => {
              const isSelected = selectedAddOns.includes(addon.id);
              const price = addon.price;
              return (
                <Pressable
                  key={addon.id}
                  style={[styles.addOnCard, isSelected && styles.addOnCardActive]}
                  onPress={() => toggleAddOn(addon.id)}
                >
                  <View style={[styles.addOnIcon, isSelected && styles.addOnIconActive]}>
                    <Ionicons name={addon.icon as any} size={20} color={isSelected ? "#fff" : C.primary} />
                  </View>
                  <View style={styles.addOnInfo}>
                    <Text style={[styles.addOnLabel, isSelected && styles.addOnLabelActive]}>
                      {addon.label}
                    </Text>
                    <Text style={styles.addOnDesc}>{addon.description}</Text>
                  </View>
                  <View style={styles.addOnPriceCol}>
                    <Text style={[styles.addOnPrice, isSelected && { color: C.primary }]}>
                      +{breakdown.currencySymbol}{price}
                    </Text>
                    <View style={[styles.addOnCheck, isSelected && styles.addOnCheckActive]}>
                      {isSelected && <Ionicons name="checkmark" size={12} color="#fff" />}
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Session Notes</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="What would you like to focus on?"
            placeholderTextColor={C.textMuted}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Pricing Breakdown */}
        <View style={styles.pricingCard}>
          <Pressable
            style={styles.pricingHeader}
            onPress={() => { setShowBreakdown(!showBreakdown); Haptics.selectionAsync(); }}
          >
            <View style={styles.pricingHeaderLeft}>
              <Ionicons name="calculator-outline" size={18} color={C.text} />
              <Text style={styles.pricingHeaderTitle}>Price Breakdown</Text>
            </View>
            <Ionicons
              name={showBreakdown ? "chevron-up" : "chevron-down"}
              size={16}
              color={C.textMuted}
            />
          </Pressable>

          {showBreakdown && (
            <View style={styles.breakdownBody}>
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>
                  Tier base ({tierInfo.label} · {tierInfo.description})
                </Text>
                <Text style={styles.breakdownValue}>
                  {breakdown.currencySymbol}{breakdown.tierBase}/hr
                </Text>
              </View>

              {multipliers.map((m, i) => (
                <View key={i} style={styles.breakdownRow}>
                  <View style={styles.breakdownLabelRow}>
                    <Ionicons
                      name={m.type === "surge" ? "flash" : "trending-down"}
                      size={12}
                      color={m.type === "surge" ? "#F59E0B" : C.primary}
                    />
                    <Text style={styles.breakdownLabel}>{m.reason}</Text>
                  </View>
                  <Text style={[styles.breakdownValue, { color: m.type === "surge" ? "#F59E0B" : C.primary }]}>
                    ×{m.value.toFixed(2)}
                  </Text>
                </View>
              ))}

              <View style={[styles.breakdownRow, styles.breakdownHighlight]}>
                <Text style={styles.breakdownLabelBold}>Effective rate</Text>
                <Text style={styles.breakdownValueBold}>
                  {breakdown.currencySymbol}{breakdown.finalHourlyRate}/hr
                </Text>
              </View>

              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>
                  {breakdown.currencySymbol}{breakdown.finalHourlyRate} × {selectedDuration}h
                </Text>
                <Text style={styles.breakdownValue}>
                  {breakdown.currencySymbol}{(breakdown.finalHourlyRate * selectedDuration).toLocaleString()}
                </Text>
              </View>

              {selectedAddOns.map((aId) => {
                const addon = ADD_ONS.find((a) => a.id === aId);
                const price = addon ? addon.price : 0;
                return addon ? (
                  <View key={aId} style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>{addon.label}</Text>
                    <Text style={styles.breakdownValue}>
                      +{breakdown.currencySymbol}{price}
                    </Text>
                  </View>
                ) : null;
              })}

              <View style={styles.breakdownDivider} />

              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Subtotal</Text>
                <Text style={styles.breakdownValue}>
                  {breakdown.currencySymbol}{breakdown.subtotal.toLocaleString()}
                </Text>
              </View>
              <View style={styles.breakdownRow}>
                <View style={styles.breakdownLabelRow}>
                  <Ionicons name="shield-checkmark-outline" size={12} color={C.success} />
                  <Text style={styles.breakdownLabel}>
                    CricCoach fee ({(breakdown.commissionRate * 100).toFixed(0)}%)
                  </Text>
                </View>
                <Text style={styles.breakdownValue}>
                  {breakdown.currencySymbol}{breakdown.commission.toLocaleString()}
                </Text>
              </View>
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Coach receives</Text>
                <Text style={[styles.breakdownValue, { color: C.primary }]}>
                  {breakdown.currencySymbol}{(breakdown.total - breakdown.commission).toLocaleString()}
                </Text>
              </View>
            </View>
          )}

          <View style={styles.pricingTotal}>
            <View>
              <Text style={styles.pricingTotalLabel}>You pay today</Text>
              {breakdown.surgeActive && (
                <View style={styles.surgeTag}>
                  <Ionicons name="flash" size={10} color="#F59E0B" />
                  <Text style={styles.surgeTagText}>{combinedMultiplier.toFixed(2)}× surge</Text>
                </View>
              )}
            </View>
            <Text style={styles.pricingTotalValue}>
              {breakdown.currencySymbol}{breakdown.total.toLocaleString()}
            </Text>
          </View>

          <View style={styles.paymentInfo}>
            <Ionicons name="shield-checkmark" size={14} color={C.success} />
            <Text style={styles.paymentInfoText}>
              Secure payment. Coach is paid by CricCoach after session completion.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Book Button */}
      <View style={[styles.footer, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 10 }]}>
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
              ? `Confirm & Pay ${breakdown.currencySymbol}${breakdown.total.toLocaleString()}`
              : "Select date, time & location"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center" },
  notFoundText: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  coachSummary: {
    flexDirection: "row",
    alignItems: "flex-start",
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
    gap: 12,
  },
  coachInfo: { flex: 1, gap: 6 },
  coachNameRow: { gap: 4 },
  coachName: { fontSize: 17, fontFamily: "Inter_700Bold", color: C.text },
  tierBadge: { alignSelf: "flex-start", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  tierBadgeText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  coachMeta: { flexDirection: "row", alignItems: "center", gap: 4 },
  coachLocation: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textMuted, marginRight: 4 },
  coachRating: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.gold },
  baseLabel: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  basePriceValue: { fontSize: 17, fontFamily: "Inter_700Bold", color: C.text },
  surgeAlert: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FDE68A",
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    gap: 8,
  },
  surgeAlertLeft: { flexDirection: "row", alignItems: "flex-start", gap: 8, flex: 1 },
  surgeAlertTitle: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#92400E" },
  surgeAlertSub: { fontSize: 11, fontFamily: "Inter_400Regular", color: "#B45309", marginTop: 2 },
  surgeAlertRate: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#92400E" },
  discountAlert: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#EDF7F1",
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  discountAlertText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.primary },
  section: { paddingHorizontal: 16, marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: C.text, marginBottom: 4 },
  sectionSubtitle: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textMuted, marginBottom: 12 },
  datesRow: { gap: 10, paddingRight: 4, paddingTop: 8 },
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
    position: "relative",
  },
  dateCardActive: { backgroundColor: C.primary, borderColor: C.primary },
  dateCardUnavailable: { opacity: 0.38, backgroundColor: C.backgroundSecondary },
  dateTextUnavailable: { color: C.textMuted },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
  availBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#EDF7F1", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  availBadgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: C.primary },
  noDateHint: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 20, paddingHorizontal: 8, justifyContent: "center" },
  noDateHintText: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textMuted, flex: 1, textAlign: "center" },
  dateDayName: { fontSize: 11, fontFamily: "Inter_500Medium", color: C.textMuted, textTransform: "uppercase" },
  dateDayNum: { fontSize: 22, fontFamily: "Inter_700Bold", color: C.text },
  dateMonth: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  dateTextActive: { color: "#fff" },
  dateTextActiveMuted: { color: "rgba(255,255,255,0.75)" },
  weekendDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "#F59E0B", position: "absolute", top: 6, right: 6 },
  weekendDotActive: { backgroundColor: "rgba(255,255,255,0.6)" },
  timesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  timeSlot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.backgroundCard,
  },
  timeSlotActive: { backgroundColor: C.primary, borderColor: C.primary },
  timeSlotPeak: { borderColor: "#FDE68A", backgroundColor: "#FFFBEB" },
  timeText: { fontSize: 12, fontFamily: "Inter_500Medium", color: C.textSecondary },
  timeTextActive: { color: "#fff", fontFamily: "Inter_600SemiBold" },
  timeLegend: { flexDirection: "row", alignItems: "center", gap: 4 },
  timeLegendText: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
  durationRow: { flexDirection: "row", gap: 10 },
  durationBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.backgroundCard,
    alignItems: "center",
    gap: 4,
  },
  durationBtnActive: { backgroundColor: C.primary, borderColor: C.primary },
  durationText: { fontSize: 16, fontFamily: "Inter_700Bold", color: C.textSecondary },
  durationTextActive: { color: "#fff" },
  durationPrice: { fontSize: 11, fontFamily: "Inter_500Medium", color: C.textMuted },
  durationPriceActive: { color: "rgba(255,255,255,0.75)" },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chipBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.backgroundCard,
  },
  chipBtnActive: { backgroundColor: "#EDF7F1", borderColor: C.primary },
  chipBtnText: { fontSize: 14, fontFamily: "Inter_500Medium", color: C.textSecondary },
  chipBtnTextActive: { color: C.primary, fontFamily: "Inter_600SemiBold" },
  locationsList: { gap: 8 },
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
  locationItemActive: { borderColor: C.primary, backgroundColor: "#EDF7F1" },
  locationInfo: { flex: 1, gap: 4 },
  locationText: { fontSize: 14, fontFamily: "Inter_500Medium", color: C.textSecondary },
  locationTextActive: { color: C.primary, fontFamily: "Inter_600SemiBold" },
  metroChip: { backgroundColor: "#FFFBEB", borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, alignSelf: "flex-start" },
  metroChipText: { fontSize: 10, fontFamily: "Inter_600SemiBold", color: "#92400E" },
  addOnsList: { gap: 10 },
  addOnCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: C.backgroundCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  addOnCardActive: { borderColor: C.primary, backgroundColor: "#EDF7F1" },
  addOnIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#EDF7F1",
    alignItems: "center",
    justifyContent: "center",
  },
  addOnIconActive: { backgroundColor: C.primary },
  addOnInfo: { flex: 1, gap: 2 },
  addOnLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.text },
  addOnLabelActive: { color: C.primary },
  addOnDesc: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
  addOnPriceCol: { alignItems: "flex-end", gap: 6 },
  addOnPrice: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.text },
  addOnCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },
  addOnCheckActive: { backgroundColor: C.primary, borderColor: C.primary },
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
    overflow: "hidden",
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  pricingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  pricingHeaderLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  pricingHeaderTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text },
  breakdownBody: { paddingHorizontal: 16, paddingTop: 12, gap: 8 },
  breakdownRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  breakdownLabelRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  breakdownLabel: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textSecondary },
  breakdownValue: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.text },
  breakdownHighlight: { backgroundColor: C.backgroundSecondary, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, marginVertical: 2 },
  breakdownLabelBold: { fontSize: 13, fontFamily: "Inter_700Bold", color: C.text },
  breakdownValueBold: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.text },
  breakdownDivider: { height: 1, backgroundColor: C.border, marginVertical: 4 },
  pricingTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  pricingTotalLabel: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text },
  surgeTag: { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 3 },
  surgeTagText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: "#F59E0B" },
  pricingTotalValue: { fontSize: 26, fontFamily: "Inter_700Bold", color: C.primary },
  paymentInfo: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    padding: 12,
    backgroundColor: "#F0FDF4",
    borderTopWidth: 1,
    borderTopColor: "#DCFCE7",
  },
  paymentInfoText: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#166534", flex: 1 },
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
  bookBtnDisabled: { backgroundColor: C.textMuted, shadowOpacity: 0 },
  bookBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
});
