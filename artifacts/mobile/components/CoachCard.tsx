import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import colors from "@/constants/colors";
import { TIERS } from "@/utils/pricing";
import type { Coach } from "@/contexts/AppContext";

const C = colors.light;

type Props = {
  coach: Coach;
  onPress: () => void;
  onFavorite: () => void;
  isFavorite: boolean;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function CoachCard({ coach, onPress, onFavorite, isFavorite }: Props) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 15 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15 });
  };

  const tierInfo = TIERS[coach.tier];
  const currencySymbol = coach.country === "India" ? "₹" : "A$";
  const basePrice = coach.country === "India" ? tierInfo.baseIndia : tierInfo.baseAustralia;

  return (
    <AnimatedPressable
      style={[styles.card, animStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: coach.avatar }}
          style={styles.avatar}
          defaultSource={require("@/assets/images/icon.png")}
        />
        <View style={[styles.tierBadge, { backgroundColor: tierInfo.bg }]}>
          <Text style={[styles.tierText, { color: tierInfo.color }]}>
            {tierInfo.label}
          </Text>
        </View>
        <Pressable
          style={styles.favoriteBtn}
          onPress={onFavorite}
          hitSlop={8}
        >
          <Ionicons
            name={isFavorite ? "heart" : "heart-outline"}
            size={20}
            color={isFavorite ? C.error : C.textSecondary}
          />
        </Pressable>
        {!coach.isAvailable && (
          <View style={styles.unavailableBadge}>
            <Text style={styles.unavailableText}>Busy</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {coach.name}
          </Text>
          <View style={styles.ratingPill}>
            <Ionicons name="star" size={11} color={C.gold} />
            <Text style={styles.ratingText}>{coach.rating.toFixed(1)}</Text>
          </View>
        </View>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={12} color={C.textMuted} />
          <Text style={styles.location}>{coach.location}</Text>
          <Text style={styles.dot}>·</Text>
          <Text style={styles.playing}>{tierInfo.description}</Text>
        </View>

        <View style={styles.tags}>
          {coach.specialty.slice(0, 2).map((s) => (
            <View key={s} style={styles.tag}>
              <Text style={styles.tagText}>{s}</Text>
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <View>
            <Text style={styles.fromLabel}>from</Text>
            <Text style={styles.price}>
              {currencySymbol}{basePrice.toLocaleString()}
              <Text style={styles.perHour}>/hr</Text>
            </Text>
          </View>
          <View style={styles.exp}>
            <MaterialCommunityIcons
              name="cricket"
              size={13}
              color={C.primary}
            />
            <Text style={styles.expText}>{coach.experience}y exp</Text>
          </View>
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.backgroundCard,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 16,
  },
  imageContainer: {
    position: "relative",
  },
  avatar: {
    width: "100%",
    height: 160,
    backgroundColor: C.backgroundSecondary,
  },
  tierBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  tierText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
  },
  favoriteBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 20,
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  unavailableBadge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    backgroundColor: "rgba(0,0,0,0.65)",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  unavailableText: {
    color: "#fff",
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  info: {
    padding: 14,
    gap: 6,
  },
  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  name: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: C.text,
    flex: 1,
    marginRight: 8,
  },
  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#FFF8E7",
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  ratingText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: C.gold,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  location: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
  },
  dot: {
    fontSize: 13,
    color: C.textMuted,
  },
  playing: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: C.textSecondary,
  },
  tags: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
  },
  tag: {
    backgroundColor: "#EDF7F1",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: C.primary,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 2,
  },
  fromLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
  },
  price: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  perHour: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
  },
  exp: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  expText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: C.primary,
  },
});
