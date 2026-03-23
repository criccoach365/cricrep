import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CoachCard } from "@/components/CoachCard";
import colors from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import type { Coach, CoachSpecialty, Country } from "@/contexts/AppContext";

const C = colors.light;

const SPECIALTIES: CoachSpecialty[] = [
  "Batting",
  "Bowling",
  "Fielding",
  "Wicket Keeping",
  "All-round",
  "Fitness",
];

const COUNTRIES: (Country | "All")[] = ["All", "India", "Australia"];

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const { coaches, toggleFavorite, isFavorite, selectedCountry, setSelectedCountry } =
    useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState<CoachSpecialty | "All">("All");
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);

  const filteredCoaches = useMemo(() => {
    return coaches.filter((c) => {
      const matchesCountry =
        selectedCountry === "All" || c.country === selectedCountry;
      const matchesSearch =
        searchQuery === "" ||
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.location.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSpecialty =
        selectedSpecialty === "All" || c.specialty.includes(selectedSpecialty as CoachSpecialty);
      const matchesAvailability = !showAvailableOnly || c.isAvailable;
      return matchesCountry && matchesSearch && matchesSpecialty && matchesAvailability;
    });
  }, [coaches, selectedCountry, searchQuery, selectedSpecialty, showAvailableOnly]);

  const topRated = useMemo(
    () => coaches.filter((c) => c.rating >= 4.8).slice(0, 4),
    [coaches]
  );

  const handleCoachPress = (coach: Coach) => {
    Haptics.selectionAsync();
    router.push({ pathname: "/coach/[id]", params: { id: coach.id } });
  };

  const handleFavorite = (coachId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(coachId);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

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
          <View>
            <Text style={styles.greeting}>Find Your Coach</Text>
            <Text style={styles.subtitle}>
              Book top cricket coaches in India & Australia
            </Text>
          </View>
          <Pressable style={styles.filterToggle} onPress={() => {
            setShowAvailableOnly(!showAvailableOnly);
            Haptics.selectionAsync();
          }}>
            <Ionicons
              name={showAvailableOnly ? "checkmark-circle" : "checkmark-circle-outline"}
              size={20}
              color={showAvailableOnly ? C.primary : C.textMuted}
            />
            <Text style={[styles.filterToggleText, showAvailableOnly && { color: C.primary }]}>
              Available
            </Text>
          </Pressable>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color={C.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search coaches or locations..."
            placeholderTextColor={C.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={C.textMuted} />
            </Pressable>
          )}
        </View>

        {/* Country Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.countryRow}
        >
          {COUNTRIES.map((country) => (
            <Pressable
              key={country}
              style={[
                styles.countryChip,
                selectedCountry === country && styles.countryChipActive,
              ]}
              onPress={() => {
                setSelectedCountry(country);
                Haptics.selectionAsync();
              }}
            >
              {country !== "All" && (
                <Text style={styles.countryFlag}>
                  {country === "India" ? "🇮🇳" : "🇦🇺"}
                </Text>
              )}
              <Text
                style={[
                  styles.countryChipText,
                  selectedCountry === country && styles.countryChipTextActive,
                ]}
              >
                {country}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Specialty Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.specialtyRow}
        >
          {(["All", ...SPECIALTIES] as (CoachSpecialty | "All")[]).map((s) => (
            <Pressable
              key={s}
              style={[
                styles.specialtyChip,
                selectedSpecialty === s && styles.specialtyChipActive,
              ]}
              onPress={() => {
                setSelectedSpecialty(s);
                Haptics.selectionAsync();
              }}
            >
              <Text
                style={[
                  styles.specialtyText,
                  selectedSpecialty === s && styles.specialtyTextActive,
                ]}
              >
                {s}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Top Rated Section (visible when no filters applied) */}
        {searchQuery === "" && selectedSpecialty === "All" && selectedCountry === "All" && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="star" size={16} color={C.gold} />
              <Text style={styles.sectionTitle}>Top Rated</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            >
              {topRated.map((coach) => (
                <Pressable
                  key={coach.id}
                  style={styles.featuredCard}
                  onPress={() => handleCoachPress(coach)}
                >
                  <View style={styles.featuredBadge}>
                    <Ionicons name="star" size={11} color={C.gold} />
                    <Text style={styles.featuredBadgeText}>{coach.rating}</Text>
                  </View>
                  <Text style={styles.featuredName} numberOfLines={1}>
                    {coach.name}
                  </Text>
                  <Text style={styles.featuredLocation}>{coach.location}</Text>
                  <View style={styles.featuredSpecialty}>
                    <MaterialCommunityIcons name="cricket" size={12} color={C.primary} />
                    <Text style={styles.featuredSpecialtyText}>
                      {coach.specialty[0]}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {/* All Coaches */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="cricket" size={16} color={C.primary} />
            <Text style={styles.sectionTitle}>
              {filteredCoaches.length} Coach{filteredCoaches.length !== 1 ? "es" : ""}
            </Text>
          </View>

          {filteredCoaches.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="cricket" size={48} color={C.border} />
              <Text style={styles.emptyTitle}>No coaches found</Text>
              <Text style={styles.emptySubtitle}>
                Try adjusting your filters or search terms
              </Text>
            </View>
          ) : (
            filteredCoaches.map((coach) => (
              <CoachCard
                key={coach.id}
                coach={coach}
                onPress={() => handleCoachPress(coach)}
                onFavorite={() => handleFavorite(coach.id)}
                isFavorite={isFavorite(coach.id)}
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
    paddingBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  greeting: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
    marginTop: 2,
  },
  filterToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: C.backgroundCard,
    borderRadius: 20,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  filterToggleText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: C.textMuted,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.backgroundCard,
    borderRadius: 14,
    marginHorizontal: 20,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: C.text,
  },
  countryRow: {
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 10,
  },
  countryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: C.backgroundCard,
    borderWidth: 1,
    borderColor: C.border,
  },
  countryChipActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  countryFlag: {
    fontSize: 14,
  },
  countryChipText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: C.textSecondary,
  },
  countryChipTextActive: {
    color: "#fff",
  },
  specialtyRow: {
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 16,
  },
  specialtyChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: C.backgroundSecondary,
  },
  specialtyChipActive: {
    backgroundColor: "#EDF7F1",
    borderWidth: 1,
    borderColor: C.primary,
  },
  specialtyText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: C.textSecondary,
  },
  specialtyTextActive: {
    color: C.primary,
    fontFamily: "Inter_600SemiBold",
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  horizontalList: {
    gap: 12,
    paddingRight: 4,
    marginBottom: 20,
  },
  featuredCard: {
    width: 140,
    backgroundColor: C.backgroundCard,
    borderRadius: 14,
    padding: 14,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    gap: 6,
  },
  featuredBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FFF8E7",
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    alignSelf: "flex-start",
  },
  featuredBadgeText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    color: C.gold,
  },
  featuredName: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  featuredLocation: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
  },
  featuredSpecialty: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  featuredSpecialtyText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: C.primary,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 48,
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
    paddingHorizontal: 20,
  },
});
