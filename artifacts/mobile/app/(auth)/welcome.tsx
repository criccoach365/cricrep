import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Dimensions,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "@/constants/colors";

const C = colors.light;
const { width } = Dimensions.get("window");

const FEATURES = [
  { icon: "search-outline", label: "Find top-rated cricket coaches" },
  { icon: "flash-outline", label: "Instant booking with surge pricing" },
  { icon: "globe-outline", label: "Coaches in India & Australia" },
  { icon: "shield-checkmark-outline", label: "Verified & tiered coach system" },
];

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 60 : insets.top;
  const bottomPad = Platform.OS === "web" ? 40 : insets.bottom;

  return (
    <View style={styles.container}>
      <View style={[styles.topSection, { paddingTop: topPad + 40 }]}>
        <View style={styles.logoContainer}>
          <View style={styles.logoBg}>
            <MaterialCommunityIcons name="cricket" size={48} color="#fff" />
          </View>
        </View>

        <Text style={styles.appName}>CricCoach</Text>
        <Text style={styles.tagline}>
          Book top cricket coaches{"\n"}in India & Australia
        </Text>

        <View style={styles.featuresContainer}>
          {FEATURES.map((feat, i) => (
            <View key={i} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Ionicons name={feat.icon as any} size={18} color={C.primary} />
              </View>
              <Text style={styles.featureText}>{feat.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.bottomSection, { paddingBottom: bottomPad + 20 }]}>
        <Pressable
          style={({ pressed }) => [styles.signUpBtn, pressed && { opacity: 0.9 }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); router.push("/(auth)/sign-up"); }}
        >
          <Ionicons name="person-add" size={18} color="#fff" />
          <Text style={styles.signUpBtnText}>Create Account</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.signInBtn, pressed && { opacity: 0.9 }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/(auth)/sign-in"); }}
        >
          <Ionicons name="log-in-outline" size={18} color={C.primary} />
          <Text style={styles.signInBtnText}>Sign In</Text>
        </Pressable>

        <View style={styles.flagsRow}>
          <Text style={styles.flagEmoji}>🇮🇳</Text>
          <Text style={styles.flagDivider}>·</Text>
          <Text style={styles.flagEmoji}>🇦🇺</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background, justifyContent: "space-between" },
  topSection: { alignItems: "center", paddingHorizontal: 32 },
  logoContainer: { marginBottom: 20 },
  logoBg: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  appName: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    color: C.text,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 18,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
    textAlign: "center",
    lineHeight: 26,
    marginTop: 8,
  },
  featuresContainer: {
    width: "100%",
    marginTop: 36,
    gap: 14,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: C.backgroundCard,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  featureIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#EDF7F1",
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: C.text,
    flex: 1,
  },
  bottomSection: {
    paddingHorizontal: 24,
    gap: 12,
  },
  signUpBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: C.primary,
    borderRadius: 16,
    paddingVertical: 17,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  signUpBtnText: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
  signInBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: C.backgroundCard,
    borderRadius: 16,
    paddingVertical: 17,
    borderWidth: 1.5,
    borderColor: C.primary,
  },
  signInBtnText: { fontSize: 17, fontFamily: "Inter_700Bold", color: C.primary },
  flagsRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 8 },
  flagEmoji: { fontSize: 20 },
  flagDivider: { fontSize: 16, color: C.textMuted },
});
