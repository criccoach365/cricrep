import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import colors from "@/constants/colors";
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

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Image
          source={{ uri: session.coachAvatar }}
          style={styles.avatar}
        />
        <View style={styles.headerInfo}>
          <Text style={styles.coachName}>{session.coachName}</Text>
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
          <View style={styles.detailItem}>
            <Ionicons name="cash-outline" size={15} color={C.textMuted} />
            <Text style={styles.detailText}>A${session.totalPrice}</Text>
          </View>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="location-outline" size={15} color={C.textMuted} />
          <Text style={styles.detailTextFull} numberOfLines={1}>
            {session.location}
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
    gap: 3,
  },
  coachName: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: C.text,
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
