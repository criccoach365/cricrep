import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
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
import { useAuth } from "@/contexts/AuthContext";
import type { UserRole } from "@/contexts/AuthContext";

const C = colors.light;

const ROLES: { id: UserRole; label: string; icon: string; desc: string }[] = [
  {
    id: "student",
    label: "Student",
    icon: "school-outline",
    desc: "Book sessions & improve your game",
  },
  {
    id: "coach",
    label: "Coach",
    icon: "trophy-outline",
    desc: "Offer coaching & earn on your schedule",
  },
];

export default function SignUpScreen() {
  const insets = useSafeAreaInsets();
  const { signUp } = useAuth();
  const topPad = Platform.OS === "web" ? 60 : insets.top;
  const bottomPad = Platform.OS === "web" ? 40 : insets.bottom;

  const [role, setRole] = useState<UserRole>("student");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignUp = async () => {
    if (!name.trim()) { Alert.alert("Required", "Please enter your full name."); return; }
    if (!email.trim()) { Alert.alert("Required", "Please enter your email address."); return; }
    if (!phone.trim()) { Alert.alert("Required", "Please enter your phone number."); return; }
    if (!city.trim()) { Alert.alert("Required", "Please enter your city."); return; }
    if (!password) { Alert.alert("Required", "Please create a password."); return; }
    if (password.length < 6) { Alert.alert("Weak Password", "Password must be at least 6 characters."); return; }
    if (password !== confirmPassword) { Alert.alert("Mismatch", "Passwords do not match."); return; }

    setIsSubmitting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const result = await signUp({
      name: name.trim(),
      email: email.trim(),
      password,
      phone: phone.trim(),
      country: "India",
      city: city.trim(),
      role,
    });

    setIsSubmitting(false);

    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (role === "coach") {
        router.replace("/coach-onboarding");
      } else {
        router.replace("/(tabs)");
      }
    } else {
      Alert.alert("Error", result.error || "Failed to create account.");
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: bottomPad + 20 }}
      >
        <View style={[styles.header, { paddingTop: topPad + 12 }]}>
          <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="arrow-back" size={22} color={C.text} />
          </Pressable>
        </View>

        <View style={styles.titleSection}>
          <View style={styles.logoSmall}>
            <MaterialCommunityIcons name="cricket" size={28} color="#fff" />
          </View>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join CricCoach and start your journey</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>I am a...</Text>
            <View style={styles.roleRow}>
              {ROLES.map((r) => {
                const active = role === r.id;
                return (
                  <Pressable
                    key={r.id}
                    style={[styles.roleCard, active && styles.roleCardActive]}
                    onPress={() => { setRole(r.id); Haptics.selectionAsync(); }}
                  >
                    <View style={[styles.roleIconWrap, active && styles.roleIconWrapActive]}>
                      <Ionicons
                        name={r.icon as any}
                        size={22}
                        color={active ? "#fff" : C.textSecondary}
                      />
                    </View>
                    <Text style={[styles.roleLabel, active && styles.roleLabelActive]}>{r.label}</Text>
                    <Text style={[styles.roleDesc, active && styles.roleDescActive]}>{r.desc}</Text>
                    {active && (
                      <View style={styles.roleCheck}>
                        <Ionicons name="checkmark-circle" size={18} color={C.primary} />
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
            {role === "coach" && (
              <View style={styles.coachNote}>
                <Ionicons name="information-circle-outline" size={15} color={C.primary} />
                <Text style={styles.coachNoteText}>
                  You'll complete a short onboarding to set up your coaching profile after sign-up.
                </Text>
              </View>
            )}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Full Name</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={18} color={C.textMuted} />
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="e.g. Rahul Sharma"
                placeholderTextColor={C.textMuted}
                autoCapitalize="words"
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Email Address</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={18} color={C.textMuted} />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={C.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Phone Number</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.flag}>🇮🇳</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="+91 98765 43210"
                placeholderTextColor={C.textMuted}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>City</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="location-outline" size={18} color={C.textMuted} />
              <TextInput
                style={styles.input}
                value={city}
                onChangeText={setCity}
                placeholder="e.g. Mumbai"
                placeholderTextColor={C.textMuted}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Password</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={18} color={C.textMuted} />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="Min 6 characters"
                placeholderTextColor={C.textMuted}
                secureTextEntry={!showPassword}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={8}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={18} color={C.textMuted} />
              </Pressable>
            </View>
            {password.length > 0 && (
              <View style={styles.strengthRow}>
                <View style={[styles.strengthBar, { backgroundColor: password.length >= 8 ? C.primary : password.length >= 6 ? C.warning : C.error }]}>
                  <View style={[styles.strengthFill, { width: `${Math.min(100, (password.length / 10) * 100)}%` }]} />
                </View>
                <Text style={styles.strengthText}>
                  {password.length < 6 ? "Too weak" : password.length < 8 ? "Fair" : "Strong"}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Confirm Password</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={18} color={C.textMuted} />
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Re-enter password"
                placeholderTextColor={C.textMuted}
                secureTextEntry={!showPassword}
              />
              {confirmPassword.length > 0 && (
                <Ionicons
                  name={password === confirmPassword ? "checkmark-circle" : "close-circle"}
                  size={18}
                  color={password === confirmPassword ? C.primary : C.error}
                />
              )}
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [styles.submitBtn, pressed && { opacity: 0.9 }, isSubmitting && { opacity: 0.7 }]}
            onPress={handleSignUp}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Text style={styles.submitBtnText}>Creating Account...</Text>
            ) : (
              <>
                <Ionicons name="person-add" size={18} color="#fff" />
                <Text style={styles.submitBtnText}>
                  {role === "coach" ? "Create Coach Account" : "Create Account"}
                </Text>
              </>
            )}
          </Pressable>

          <View style={styles.signInRow}>
            <Text style={styles.signInPrompt}>Already have an account?</Text>
            <Pressable onPress={() => router.replace("/(auth)/sign-in")}>
              <Text style={styles.signInLink}>Sign In</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: { paddingHorizontal: 16, paddingBottom: 8 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.backgroundCard,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  titleSection: { alignItems: "center", paddingHorizontal: 24, marginBottom: 28, gap: 8 },
  logoSmall: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  title: { fontSize: 28, fontFamily: "Inter_700Bold", color: C.text },
  subtitle: { fontSize: 15, fontFamily: "Inter_400Regular", color: C.textMuted, textAlign: "center" },
  form: { paddingHorizontal: 24, gap: 18 },
  fieldGroup: { gap: 8 },
  fieldLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text, marginLeft: 2 },
  roleRow: { flexDirection: "row", gap: 12 },
  roleCard: {
    flex: 1,
    backgroundColor: C.backgroundCard,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: C.border,
    padding: 16,
    gap: 6,
    alignItems: "flex-start",
    position: "relative",
  },
  roleCardActive: { borderColor: C.primary, backgroundColor: "#EDF7F1" },
  roleIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.background,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  roleIconWrapActive: { backgroundColor: C.primary },
  roleLabel: { fontSize: 16, fontFamily: "Inter_700Bold", color: C.text },
  roleLabelActive: { color: C.primary },
  roleDesc: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted, lineHeight: 16 },
  roleDescActive: { color: "#2E7D5A" },
  roleCheck: { position: "absolute", top: 10, right: 10 },
  coachNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#EDF7F1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#B6DEC8",
  },
  coachNoteText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", color: "#1A6B3C", lineHeight: 18 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: C.backgroundCard,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  input: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: C.text },
  flag: { fontSize: 18 },
  strengthRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  strengthBar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: C.border, overflow: "hidden" },
  strengthFill: { height: "100%", backgroundColor: C.primary, borderRadius: 2 },
  strengthText: { fontSize: 11, fontFamily: "Inter_500Medium", color: C.textMuted },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: C.primary,
    borderRadius: 16,
    paddingVertical: 17,
    marginTop: 8,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  submitBtnText: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
  signInRow: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 4 },
  signInPrompt: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textMuted },
  signInLink: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.primary },
});
