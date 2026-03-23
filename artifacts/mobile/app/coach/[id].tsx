import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Animated,
  Image,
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

const C = colors.light;

const REVIEWS = [
  { id: "r1", user: "James K.", rating: 5, comment: "Steve transformed my batting technique completely. Best investment I've made!", date: "Mar 2026" },
  { id: "r2", user: "Priya M.", rating: 5, comment: "Extremely professional and knowledgeable. My game has improved significantly.", date: "Feb 2026" },
  { id: "r3", user: "Thomas H.", rating: 4, comment: "Great coach with excellent attention to detail. Highly recommended!", date: "Jan 2026" },
];

export default function CoachDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { coaches, toggleFavorite, isFavorite } = useApp();
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;

  const coach = coaches.find((c) => c.id === id);

  if (!coach) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Coach not found</Text>
      </View>
    );
  }

  const currencySymbol = coach.country === "India" ? "₹" : "A$";
  const fav = isFavorite(coach.id);

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.headerBar,
          { paddingTop: insets.top, opacity: headerOpacity },
        ]}
      >
        <Text style={styles.headerBarTitle} numberOfLines={1}>
          {coach.name}
        </Text>
      </Animated.View>

      <Animated.ScrollView
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: Platform.OS === "web" ? 120 : insets.bottom + 100,
        }}
      >
        {/* Hero Image */}
        <View style={styles.heroContainer}>
          <Image
            source={{ uri: coach.avatar }}
            style={styles.heroImage}
          />
          <View style={[styles.heroOverlay]} />
          <View style={[styles.heroContent, { paddingBottom: 24 }]}>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={14} color={C.gold} />
              <Text style={styles.ratingText}>
                {coach.rating.toFixed(1)} ({coach.reviewCount} reviews)
              </Text>
            </View>
            <Text style={styles.heroName}>{coach.name}</Text>
            <View style={styles.heroLocation}>
              <Ionicons name="location" size={15} color="rgba(255,255,255,0.8)" />
              <Text style={styles.heroLocationText}>
                {coach.location}, {coach.country}
              </Text>
            </View>
          </View>
          <Pressable
            style={[styles.favoriteBtn, { top: insets.top + 48 }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              toggleFavorite(coach.id);
            }}
          >
            <Ionicons
              name={fav ? "heart" : "heart-outline"}
              size={22}
              color={fav ? C.error : "#fff"}
            />
          </Pressable>
        </View>

        {/* Quick Stats */}
        <View style={styles.quickStats}>
          <View style={styles.quickStat}>
            <Text style={styles.quickStatValue}>{coach.experience}+</Text>
            <Text style={styles.quickStatLabel}>Years Exp</Text>
          </View>
          <View style={styles.quickStatDivider} />
          <View style={styles.quickStat}>
            <Text style={styles.quickStatValue}>{coach.totalSessions}</Text>
            <Text style={styles.quickStatLabel}>Sessions</Text>
          </View>
          <View style={styles.quickStatDivider} />
          <View style={styles.quickStat}>
            <Text style={styles.quickStatValue}>
              {coach.isAvailable ? "Open" : "Busy"}
            </Text>
            <Text
              style={[
                styles.quickStatLabel,
                { color: coach.isAvailable ? C.success : C.error },
              ]}
            >
              {coach.isAvailable ? "Available" : "Unavailable"}
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          {/* Specialties */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Specialties</Text>
            <View style={styles.specialtiesRow}>
              {coach.specialty.map((s) => (
                <View key={s} style={styles.specialtyPill}>
                  <MaterialCommunityIcons name="cricket" size={13} color={C.primary} />
                  <Text style={styles.specialtyText}>{s}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Bio */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.bioText}>{coach.bio}</Text>
          </View>

          {/* Certifications */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Certifications</Text>
            <View style={styles.certsContainer}>
              {coach.certifications.map((cert) => (
                <View key={cert} style={styles.certItem}>
                  <Ionicons name="ribbon" size={16} color={C.gold} />
                  <Text style={styles.certText}>{cert}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Reviews */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Reviews</Text>
            {REVIEWS.map((review) => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <View style={styles.reviewUser}>
                    <View style={styles.reviewAvatar}>
                      <Text style={styles.reviewAvatarText}>
                        {review.user[0]}
                      </Text>
                    </View>
                    <View>
                      <Text style={styles.reviewName}>{review.user}</Text>
                      <Text style={styles.reviewDate}>{review.date}</Text>
                    </View>
                  </View>
                  <View style={styles.reviewStars}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Ionicons
                        key={i}
                        name="star"
                        size={12}
                        color={i < review.rating ? C.gold : C.border}
                      />
                    ))}
                  </View>
                </View>
                <Text style={styles.reviewComment}>{review.comment}</Text>
              </View>
            ))}
          </View>
        </View>
      </Animated.ScrollView>

      {/* Book Button */}
      <View
        style={[
          styles.bookingBar,
          { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 10 },
        ]}
      >
        <View style={styles.priceContainer}>
          <Text style={styles.price}>
            {currencySymbol}{coach.pricePerHour.toLocaleString()}
          </Text>
          <Text style={styles.priceLabel}>per hour</Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.bookBtn,
            !coach.isAvailable && styles.bookBtnDisabled,
            pressed && { opacity: 0.85 },
          ]}
          onPress={() => {
            if (!coach.isAvailable) return;
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push({ pathname: "/book/[id]", params: { id: coach.id } });
          }}
          disabled={!coach.isAvailable}
        >
          <Ionicons name="calendar" size={18} color="#fff" />
          <Text style={styles.bookBtnText}>
            {coach.isAvailable ? "Book Session" : "Not Available"}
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
  headerBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: C.backgroundCard,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerBarTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: C.text,
    textAlign: "center",
    marginTop: 12,
  },
  heroContainer: {
    height: 320,
    position: "relative",
    overflow: "hidden",
  },
  heroImage: {
    width: "100%",
    height: "100%",
    backgroundColor: C.backgroundSecondary,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(13,27,42,0.3)",
  },
  heroContent: {
    position: "absolute",
    bottom: 0,
    left: 20,
    right: 20,
    gap: 6,
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignSelf: "flex-start",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  ratingText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  heroName: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  heroLocation: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  heroLocationText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.8)",
  },
  favoriteBtn: {
    position: "absolute",
    right: 20,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 22,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  quickStats: {
    flexDirection: "row",
    backgroundColor: C.backgroundCard,
    marginHorizontal: 20,
    marginTop: -24,
    borderRadius: 16,
    paddingVertical: 16,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
    zIndex: 10,
  },
  quickStat: {
    flex: 1,
    alignItems: "center",
    gap: 3,
  },
  quickStatDivider: {
    width: 1,
    backgroundColor: C.border,
    marginVertical: 4,
  },
  quickStatValue: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  quickStatLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: C.text,
    marginBottom: 12,
  },
  specialtiesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  specialtyPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#EDF7F1",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  specialtyText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: C.primary,
  },
  bioText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
    lineHeight: 24,
  },
  certsContainer: {
    gap: 10,
  },
  certItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FFF8E7",
    borderRadius: 10,
    padding: 12,
  },
  certText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: C.text,
  },
  reviewCard: {
    backgroundColor: C.backgroundCard,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    gap: 8,
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  reviewUser: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  reviewAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  reviewAvatarText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  reviewName: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: C.text,
  },
  reviewDate: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
  },
  reviewStars: {
    flexDirection: "row",
    gap: 2,
  },
  reviewComment: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
    lineHeight: 22,
  },
  bookingBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.backgroundCard,
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: C.border,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  priceContainer: {
    gap: 2,
  },
  price: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  priceLabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
  },
  bookBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 14,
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
