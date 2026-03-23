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

const C = colors.light;

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const topPad = Platform.OS === "web" ? 60 : insets.top;
  const bottomPad = Platform.OS === "web" ? 40 : insets.bottom;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignIn = async () => {
    if (!email.trim()) { Alert.alert("Required", "Please enter your email address."); return; }
    if (!password) { Alert.alert("Required", "Please enter your password."); return; }

    setIsSubmitting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const result = await signIn(email.trim(), password);

    setIsSubmitting(false);

    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/(tabs)");
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Sign In Failed", result.error || "Invalid credentials.");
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
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to your CricCoach account</Text>
        </View>

        <View style={styles.form}>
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
            <Text style={styles.fieldLabel}>Password</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={18} color={C.textMuted} />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                placeholderTextColor={C.textMuted}
                secureTextEntry={!showPassword}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={8}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={18} color={C.textMuted} />
              </Pressable>
            </View>
          </View>

          <Pressable style={styles.forgotBtn}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.submitBtn, pressed && { opacity: 0.9 }, isSubmitting && { opacity: 0.7 }]}
            onPress={handleSignIn}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Text style={styles.submitBtnText}>Signing In...</Text>
            ) : (
              <>
                <Ionicons name="log-in-outline" size={18} color="#fff" />
                <Text style={styles.submitBtnText}>Sign In</Text>
              </>
            )}
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.demoSection}>
            <Text style={styles.demoTitle}>Quick Demo Access</Text>
            <Text style={styles.demoSubtitle}>Try CricCoach with a pre-filled demo account</Text>
            <Pressable
              style={({ pressed }) => [styles.demoBtn, pressed && { opacity: 0.9 }]}
              onPress={async () => {
                setEmail("alex@example.com");
                setPassword("demo123");
                Haptics.selectionAsync();
              }}
            >
              <Ionicons name="flash" size={16} color={C.gold} />
              <Text style={styles.demoBtnText}>Fill Demo Credentials</Text>
            </Pressable>
          </View>

          <View style={styles.signUpRow}>
            <Text style={styles.signUpPrompt}>Don't have an account?</Text>
            <Pressable onPress={() => router.replace("/(auth)/sign-up")}>
              <Text style={styles.signUpLink}>Create Account</Text>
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
  titleSection: { alignItems: "center", paddingHorizontal: 24, marginBottom: 32, gap: 8 },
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
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text, marginLeft: 2 },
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
  forgotBtn: { alignSelf: "flex-end", marginTop: -8 },
  forgotText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.primary },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: C.primary,
    borderRadius: 16,
    paddingVertical: 17,
    marginTop: 4,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  submitBtnText: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: C.border },
  dividerText: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textMuted },
  demoSection: {
    backgroundColor: "#FFFBEB",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  demoTitle: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#92400E" },
  demoSubtitle: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#92400E", opacity: 0.7 },
  demoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 9,
    marginTop: 4,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  demoBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#92400E" },
  signUpRow: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 4 },
  signUpPrompt: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textMuted },
  signUpLink: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.primary },
});
