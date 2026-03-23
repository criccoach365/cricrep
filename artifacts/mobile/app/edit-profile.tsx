import { Ionicons } from "@expo/vector-icons";
import { Redirect, router } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";
import type { Country } from "@/contexts/AppContext";

const C = colors.light;

const GENDERS = ["Male", "Female", "Non-binary", "Prefer not to say"];
const LANGUAGES = ["English", "Hindi", "Tamil", "Telugu", "Kannada", "Marathi", "Bengali", "Punjabi"];

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [city, setCity] = useState(user?.city || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [dateOfBirth, setDateOfBirth] = useState(user?.dateOfBirth || "");
  const [gender, setGender] = useState(user?.gender || "");
  const [country, setCountry] = useState<Country>(user?.country || "India");
  const [preferredLocation, setPreferredLocation] = useState(user?.preferredLocation || "");
  const [language, setLanguage] = useState(user?.language || "English");
  const [notificationsEnabled, setNotificationsEnabled] = useState(user?.notificationsEnabled ?? true);
  const [isSaving, setIsSaving] = useState(false);

  const hasChanges =
    name !== (user?.name || "") ||
    email !== (user?.email || "") ||
    phone !== (user?.phone || "") ||
    city !== (user?.city || "") ||
    bio !== (user?.bio || "") ||
    dateOfBirth !== (user?.dateOfBirth || "") ||
    gender !== (user?.gender || "") ||
    country !== (user?.country || "India") ||
    preferredLocation !== (user?.preferredLocation || "") ||
    language !== (user?.language || "English") ||
    notificationsEnabled !== (user?.notificationsEnabled ?? true);

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert("Required", "Name cannot be empty."); return; }
    if (!email.trim()) { Alert.alert("Required", "Email cannot be empty."); return; }

    setIsSaving(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    await updateProfile({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city: city.trim(),
      bio: bio.trim(),
      dateOfBirth,
      gender,
      country,
      preferredLocation: preferredLocation.trim(),
      language,
      notificationsEnabled,
    });

    setIsSaving(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Profile Updated", "Your changes have been saved.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  if (!user) {
    return <Redirect href="/(auth)/welcome" />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 60 : insets.bottom + 60 }}
      >
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrapper}>
            <Image source={{ uri: user.avatar }} style={styles.avatar} />
            <Pressable style={styles.avatarEditBtn} onPress={() => Haptics.selectionAsync()}>
              <Ionicons name="camera" size={16} color="#fff" />
            </Pressable>
          </View>
          <Text style={styles.avatarHint}>Tap to change photo</Text>
        </View>

        {/* Personal Info */}
        <SectionHeader title="Personal Information" />

        <View style={styles.formSection}>
          <FormField label="Full Name" icon="person-outline">
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Your full name"
              placeholderTextColor={C.textMuted}
              autoCapitalize="words"
            />
          </FormField>

          <FormField label="Email Address" icon="mail-outline">
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={C.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </FormField>

          <FormField label="Phone Number" icon="call-outline">
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="+91 98765 43210"
              placeholderTextColor={C.textMuted}
              keyboardType="phone-pad"
            />
          </FormField>

          <FormField label="Date of Birth" icon="calendar-outline">
            <TextInput
              style={styles.input}
              value={dateOfBirth}
              onChangeText={setDateOfBirth}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={C.textMuted}
            />
          </FormField>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Gender</Text>
            <View style={styles.chipRow}>
              {GENDERS.map((g) => (
                <Pressable
                  key={g}
                  style={[styles.chip, gender === g && styles.chipActive]}
                  onPress={() => { setGender(g); Haptics.selectionAsync(); }}
                >
                  <Text style={[styles.chipText, gender === g && styles.chipTextActive]}>{g}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <FormField label="Bio" icon="document-text-outline">
            <TextInput
              style={[styles.input, styles.inputMulti]}
              value={bio}
              onChangeText={setBio}
              placeholder="Tell coaches about yourself and your cricket goals..."
              placeholderTextColor={C.textMuted}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </FormField>
        </View>

        {/* Location */}
        <SectionHeader title="Location & Region" />

        <View style={styles.formSection}>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Country</Text>
            <View style={styles.countryRow}>
              {(["India", "Australia"] as Country[]).map((c) => (
                <Pressable
                  key={c}
                  style={[styles.countryBtn, country === c && styles.countryBtnActive]}
                  onPress={() => { setCountry(c); Haptics.selectionAsync(); }}
                >
                  <Text style={styles.countryEmoji}>{c === "India" ? "🇮🇳" : "🇦🇺"}</Text>
                  <Text style={[styles.countryLabel, country === c && styles.countryLabelActive]}>{c}</Text>
                  {country === c && <Ionicons name="checkmark-circle" size={16} color={C.primary} />}
                </Pressable>
              ))}
            </View>
          </View>

          <FormField label="City" icon="business-outline">
            <TextInput
              style={styles.input}
              value={city}
              onChangeText={setCity}
              placeholder="e.g. Mumbai"
              placeholderTextColor={C.textMuted}
            />
          </FormField>

          <FormField label="Preferred Training Location" icon="location-outline">
            <TextInput
              style={styles.input}
              value={preferredLocation}
              onChangeText={setPreferredLocation}
              placeholder="e.g. Local cricket ground, academy name..."
              placeholderTextColor={C.textMuted}
            />
          </FormField>
        </View>

        {/* Preferences */}
        <SectionHeader title="Preferences" />

        <View style={styles.formSection}>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Preferred Language</Text>
            <View style={styles.chipRow}>
              {LANGUAGES.map((lang) => (
                <Pressable
                  key={lang}
                  style={[styles.chip, language === lang && styles.chipActive]}
                  onPress={() => { setLanguage(lang); Haptics.selectionAsync(); }}
                >
                  <Text style={[styles.chipText, language === lang && styles.chipTextActive]}>{lang}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchInfo}>
              <Ionicons name="notifications-outline" size={20} color={C.textSecondary} />
              <View>
                <Text style={styles.switchLabel}>Push Notifications</Text>
                <Text style={styles.switchSub}>Booking confirmations, reminders & offers</Text>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={(v) => { setNotificationsEnabled(v); Haptics.selectionAsync(); }}
              trackColor={{ false: C.border, true: C.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* Account Info */}
        <SectionHeader title="Account" />

        <View style={styles.formSection}>
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={18} color={C.textMuted} />
            <Text style={styles.infoLabel}>Member Since</Text>
            <Text style={styles.infoValue}>{user.memberSince}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="finger-print-outline" size={18} color={C.textMuted} />
            <Text style={styles.infoLabel}>Account ID</Text>
            <Text style={styles.infoValue}>{user.id}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Save Button */}
      <View style={[styles.footer, { paddingBottom: Platform.OS === "web" ? 24 : insets.bottom + 10 }]}>
        <Pressable
          style={({ pressed }) => [
            styles.saveBtn,
            pressed && { opacity: 0.9 },
            !hasChanges && styles.saveBtnDisabled,
            isSaving && { opacity: 0.7 },
          ]}
          onPress={handleSave}
          disabled={!hasChanges || isSaving}
        >
          {isSaving ? (
            <Text style={styles.saveBtnText}>Saving...</Text>
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={18} color="#fff" />
              <Text style={styles.saveBtnText}>Save Changes</Text>
            </>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{title}</Text>
    </View>
  );
}

function FormField({
  label,
  icon,
  children,
}: {
  label: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.fieldGroup}>
      <View style={styles.fieldLabelRow}>
        <Ionicons name={icon as any} size={15} color={C.textMuted} />
        <Text style={styles.fieldLabel}>{label}</Text>
      </View>
      <View style={styles.inputContainer}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  avatarSection: { alignItems: "center", paddingVertical: 24, gap: 10 },
  avatarWrapper: { position: "relative" },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: C.backgroundSecondary,
    borderWidth: 3,
    borderColor: C.primary,
  },
  avatarEditBtn: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  avatarHint: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
  sectionHeader: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10 },
  sectionHeaderText: { fontSize: 16, fontFamily: "Inter_700Bold", color: C.text },
  formSection: {
    backgroundColor: C.backgroundCard,
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    gap: 16,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  fieldGroup: { gap: 6 },
  fieldLabelRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  fieldLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.textSecondary },
  inputContainer: {
    backgroundColor: C.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    overflow: "hidden",
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: C.text,
  },
  inputMulti: { minHeight: 80, textAlignVertical: "top" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: C.backgroundSecondary,
    borderWidth: 1,
    borderColor: C.border,
  },
  chipActive: { backgroundColor: "#EDF7F1", borderColor: C.primary },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textSecondary },
  chipTextActive: { color: C.primary, fontFamily: "Inter_600SemiBold" },
  countryRow: { flexDirection: "row", gap: 10 },
  countryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: C.background,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: C.border,
  },
  countryBtnActive: { borderColor: C.primary, backgroundColor: "#EDF7F1" },
  countryEmoji: { fontSize: 20 },
  countryLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium", color: C.textSecondary },
  countryLabelActive: { color: C.primary, fontFamily: "Inter_600SemiBold" },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  switchInfo: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  switchLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text },
  switchSub: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 1 },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 4,
  },
  infoLabel: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium", color: C.textMuted },
  infoValue: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text },
  footer: {
    backgroundColor: C.backgroundCard,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: C.primary,
    borderRadius: 16,
    paddingVertical: 16,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  saveBtnDisabled: { backgroundColor: C.textMuted, shadowOpacity: 0 },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
});
