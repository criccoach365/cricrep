import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import colors from "@/constants/colors";
import { TIERS, ADD_ONS, fmt } from "@/utils/pricing";
import type { Session } from "@/contexts/AppContext";

const C = colors.light;

type Props = {
  session: Session;
  onCancel?: () => void;
};

const statusConfig = {
  upcoming: { label: "Upcoming", color: C.primary, bg: "#EDF7F1" },
  "in-progress": { label: "In Progress", color: "#F59E0B", bg: "#FFF8E7" },
  completed: { label: "Completed", color: C.textSecondary, bg: C.backgroundSecondary },
  cancelled: { label: "Cancelled", color: C.error, bg: "#FEF2F2" },
};

export function SessionCard({ session, onCancel }: Props) {
  const config = statusConfig[session.status];
  const dateObj = new Date(session.date);
  const formattedDate = dateObj.toLocaleDateString("en-AU", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const tierInfo = TIERS[session.coachTier];
  const symbol = session.totalPrice > 500 ? "₹" : "A$";
  const hasSurge = session.surgeMultiplier > 1;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Image source={{ uri: session.coachAvatar }} style={styles.avatar} />
        <View style={styles.headerInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.coachName}>{session.coachName}</Text>
            <View style={[styles.tierChip, { backgroundColor: tierInfo.bg }]}>
              <Text style={[styles.tierText, { color: tierInfo.color }]}>
                {tierInfo.label}
              </Text>
            </View>
          </View>
          <View style={styles.specialtyRow}>
            <MaterialCommunityIcons name="cricket" size={13} color={C.primary} />
            <Text style={styles.specialty}>{session.specialty}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: config.bg }]}>
          <Text style={[styles.statusText, { color: config.color }]}>
            {config.label}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <View style={styles.detailItem}>
            <Ionicons name="calendar-outline" size={15} color={C.textMuted} />
            <Text style={styles.detailText}>{formattedDate}</Text>
          </View>
          <View style={styles.detailItem}>
            <Ionicons name="time-outline" size={15} color={C.textMuted} />
            <Text style={styles.detailText}>{session.time}</Text>
          </View>
        </View>
        <View style={styles.detailRow}>
          <View style={styles.detailItem}>
            <Ionicons name="hourglass-outline" size={15} color={C.textMuted} />
            <Text style={styles.detailText}>{session.duration}h session</Text>
          </View>
          {hasSurge && (
            <View style={styles.surgeChip}>
              <Ionicons name="flash" size={11} color="#F59E0B" />
              <Text style={styles.surgeText}>
                {session.surgeMultiplier.toFixed(1)}× surge
              </Text>
            </View>
          )}
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="location-outline" size={15} color={C.textMuted} />
          <Text style={styles.detailTextFull} numberOfLines={1}>
            {session.location}
          </Text>
        </View>
      </View>

      {session.addOnIds.length > 0 && (
        <View style={styles.addOns}>
          <Text style={styles.addOnsLabel}>Add-ons</Text>
          <View style={styles.addOnsList}>
            {session.addOnIds.map((id) => {
              const addon = ADD_ONS.find((a) => a.id === id);
              return addon ? (
                <View key={id} style={styles.addOnChip}>
                  <Ionicons name={addon.icon as any} size={11} color={C.primary} />
                  <Text style={styles.addOnChipText}>{addon.label}</Text>
                </View>
              ) : null;
            })}
          </View>
        </View>
      )}

      <View style={styles.priceRow}>
        <View style={styles.priceBreakdown}>
          <Text style={styles.priceBase}>
            Base: {symbol}{session.basePrice}/hr × {session.duration}h
          </Text>
          {session.addOnsTotal > 0 && (
            <Text style={styles.priceBase}>
              Add-ons: +{symbol}{session.addOnsTotal}
            </Text>
          )}
        </View>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total Paid</Text>
          <Text style={styles.totalPrice}>
            {symbol}{session.totalPrice.toLocaleString()}
          </Text>
          <Text style={styles.commissionNote}>
            Coach receives {symbol}{(session.totalPrice - session.commission).toLocaleString()}
          </Text>
        </View>
      </View>

      {session.notes && (
        <View style={styles.notes}>
          <Text style={styles.notesLabel}>Notes</Text>
          <Text style={styles.notesText}>{session.notes}</Text>
        </View>
      )}

      {session.status === "upcoming" && onCancel && (
        <Pressable
          style={({ pressed }) => [styles.cancelBtn, pressed && { opacity: 0.7 }]}
          onPress={onCancel}
        >
          <Text style={styles.cancelText}>Cancel Session</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.backgroundCard,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: C.backgroundSecondary,
  },
  headerInfo: {
    flex: 1,
    gap: 4,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  coachName: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  tierChip: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tierText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
  },
  specialtyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  specialty: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: C.primary,
  },
  statusBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  divider: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 12,
  },
  details: {
    gap: 8,
  },
  detailRow: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flex: 1,
  },
  detailText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
  },
  detailTextFull: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
    flex: 1,
  },
  surgeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#FFF8E7",
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  surgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: "#F59E0B",
  },
  addOns: {
    marginTop: 10,
    gap: 6,
  },
  addOnsLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: C.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  addOnsList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  addOnChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#EDF7F1",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  addOnChipText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: C.primary,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  priceBreakdown: {
    gap: 2,
  },
  priceBase: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
  },
  totalContainer: {
    alignItems: "flex-end",
    gap: 1,
  },
  totalLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
  },
  totalPrice: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  commissionNote: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
  },
  notes: {
    marginTop: 10,
    backgroundColor: C.backgroundSecondary,
    borderRadius: 8,
    padding: 10,
  },
  notesLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: C.textMuted,
    marginBottom: 3,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  notesText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
  },
  cancelBtn: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: C.error,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  cancelText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: C.error,
  },
});
