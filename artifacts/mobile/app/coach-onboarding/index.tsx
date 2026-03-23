import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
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
import { useOnboarding } from "@/contexts/OnboardingContext";
import type { Country } from "@/contexts/AppContext";

const C = colors.light;

const TOTAL_STEPS = 8;

const STEP_TITLES = [
  "Account Setup",
  "Personal Info",
  "Coaching Profile",
  "Experience & Credentials",
  "Upload Documents",
  "Availability",
  "Coaching Mode",
  "Review & Submit",
];

const STEP_ICONS = [
  "person-add-outline",
  "id-card-outline",
  "baseball-outline",
  "ribbon-outline",
  "cloud-upload-outline",
  "calendar-outline",
  "location-outline",
  "checkmark-circle-outline",
];

const PLAYING_ROLES = ["Batsman", "Bowler", "All-rounder", "Wicketkeeper"];
const BATTING_STYLES = ["Right-hand bat", "Left-hand bat"];
const BOWLING_STYLES = ["Right-arm fast", "Right-arm medium", "Right-arm spin", "Left-arm fast", "Left-arm spin", "N/A"];
const COACHING_LEVELS = ["Beginner", "Intermediate", "Advanced"];
const SPECIAL_SKILLS = ["Batting technique", "Fast bowling", "Spin bowling", "Fitness training"];
const HIGHEST_LEVELS = ["Club", "District", "State", "International"];
const CERTIFICATIONS = ["BCCI Level 1", "BCCI Level 2", "BCCI Level 3", "CA Level 1", "CA Level 2", "CA Level 3", "ECB Advanced", "High Performance Coach", "NSCA Certified"];
const LANGUAGES = ["English", "Hindi", "Tamil", "Telugu", "Kannada", "Marathi", "Bengali", "Punjabi"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SESSION_TYPES = ["1-on-1", "Group sessions"];
const COACHING_MODES = ["Ground-based", "Online coaching", "Home visits"];
const COUNTRIES: Country[] = ["India", "Australia"];

type FormData = {
  name: string; email: string; phone: string;
  dob: string; gender: string; city: string; postcode: string; country: Country; languages: string[];
  playingRole: string; battingStyle: string; bowlingStyle: string; yearsExperience: string; coachingLevel: string; specialSkills: string[];
  highestLevel: string; certifications: string[]; pastTeams: string; achievements: string;
  hasProfilePhoto: boolean; hasIdProof: boolean; hasCertificates: boolean; hasActionVideos: boolean;
  availableDays: string[]; morningSlots: boolean; eveningSlots: boolean; sessionTypes: string[];
  coachingModes: string[]; serviceRadius: string;
};

const DEFAULT: FormData = {
  name: "", email: "", phone: "",
  dob: "", gender: "", city: "", postcode: "", country: "India", languages: [],
  playingRole: "", battingStyle: "", bowlingStyle: "", yearsExperience: "", coachingLevel: "", specialSkills: [],
  highestLevel: "", certifications: [], pastTeams: "", achievements: "",
  hasProfilePhoto: false, hasIdProof: false, hasCertificates: false, hasActionVideos: false,
  availableDays: [], morningSlots: false, eveningSlots: false, sessionTypes: [],
  coachingModes: [], serviceRadius: "10",
};

function toggleItem<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
}

function ChipSelector({
  options,
  selected,
  onToggle,
  multi = true,
}: {
  options: string[];
  selected: string | string[];
  onToggle: (val: string) => void;
  multi?: boolean;
}) {
  return (
    <View style={cs.chipRow}>
      {options.map((opt) => {
        const isSelected = Array.isArray(selected)
          ? selected.includes(opt)
          : selected === opt;
        return (
          <Pressable
            key={opt}
            style={[cs.chip, isSelected && cs.chipActive]}
            onPress={() => { onToggle(opt); Haptics.selectionAsync(); }}
          >
            <Text style={[cs.chipText, isSelected && cs.chipTextActive]}>{opt}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  multiline = false,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "email-address" | "phone-pad" | "numeric";
  multiline?: boolean;
}) {
  return (
    <View style={cs.fieldContainer}>
      <Text style={cs.fieldLabel}>{label}</Text>
      <TextInput
        style={[cs.fieldInput, multiline && cs.fieldInputMulti]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={C.textMuted}
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
        textAlignVertical={multiline ? "top" : "center"}
      />
    </View>
  );
}

export default function CoachOnboarding() {
  const insets = useSafeAreaInsets();
  const { submitApplication } = useOnboarding();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>(DEFAULT);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const update = (key: keyof FormData, value: any) => setForm((prev) => ({ ...prev, [key]: value }));
  const toggleArr = (key: keyof FormData, val: string) =>
    setForm((prev) => ({ ...prev, [key]: toggleItem(prev[key] as string[], val) }));

  const progress = useSharedValue(step / TOTAL_STEPS);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%` as any,
  }));

  const goNext = () => {
    if (!validateStep()) return;
    if (step === TOTAL_STEPS) {
      handleSubmit();
      return;
    }
    progress.value = withSpring((step + 1) / TOTAL_STEPS);
    setStep((s) => s + 1);
    Haptics.selectionAsync();
  };

  const goBack = () => {
    if (step === 1) { router.back(); return; }
    progress.value = withSpring((step - 1) / TOTAL_STEPS);
    setStep((s) => s - 1);
    Haptics.selectionAsync();
  };

  const validateStep = (): boolean => {
    const errors: string[] = [];
    if (step === 1) {
      if (!form.name.trim()) errors.push("Full name is required");
      if (!form.email.trim()) errors.push("Email is required");
      if (!form.phone.trim()) errors.push("Phone number is required");
    } else if (step === 2) {
      if (!form.city.trim()) errors.push("City is required");
      if (!form.country) errors.push("Country is required");
    } else if (step === 3) {
      if (!form.playingRole) errors.push("Playing role is required");
      if (!form.coachingLevel) errors.push("Coaching level is required");
    } else if (step === 4) {
      if (!form.highestLevel) errors.push("Highest playing level is required");
    } else if (step === 5) {
      if (!form.hasProfilePhoto) errors.push("Profile photo is required");
      if (!form.hasIdProof) errors.push("ID proof is required");
    } else if (step === 6) {
      if (form.availableDays.length === 0) errors.push("Select at least one available day");
      if (form.sessionTypes.length === 0) errors.push("Select at least one session type");
    } else if (step === 7) {
      if (form.coachingModes.length === 0) errors.push("Select at least one coaching mode");
    }
    if (errors.length > 0) {
      Alert.alert("Please fill in required fields", errors.join("\n"));
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    try {
      await submitApplication({
        name: form.name,
        email: form.email,
        phone: form.phone,
        dob: form.dob,
        gender: form.gender,
        city: form.city,
        postcode: form.postcode,
        country: form.country,
        languages: form.languages,
        playingRole: form.playingRole,
        battingStyle: form.battingStyle,
        bowlingStyle: form.bowlingStyle,
        yearsExperience: parseInt(form.yearsExperience || "0", 10),
        coachingLevel: form.coachingLevel,
        specialSkills: form.specialSkills,
        highestLevel: form.highestLevel,
        certifications: form.certifications,
        pastTeams: form.pastTeams,
        achievements: form.achievements,
        hasProfilePhoto: form.hasProfilePhoto,
        hasIdProof: form.hasIdProof,
        hasCertificates: form.hasCertificates,
        hasActionVideos: form.hasActionVideos,
        availableDays: form.availableDays,
        morningSlots: form.morningSlots,
        eveningSlots: form.eveningSlots,
        sessionTypes: form.sessionTypes,
        coachingModes: form.coachingModes,
        serviceRadius: parseInt(form.serviceRadius || "10", 10),
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Application Submitted! 🎉",
        "Your coaching application has been submitted for review. Our admin team will review your profile within 2–3 business days.",
        [{ text: "Back to Profile", onPress: () => router.replace("/(tabs)/profile") }]
      );
    } catch {
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Pressable style={styles.backBtn} onPress={goBack} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Become a Coach</Text>
          <Text style={styles.headerSub}>Step {step} of {TOTAL_STEPS}</Text>
        </View>
        <View style={styles.stepIconContainer}>
          <Ionicons name={STEP_ICONS[step - 1] as any} size={20} color={C.primary} />
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, progressStyle]} />
      </View>

      {/* Step Indicator */}
      <View style={styles.stepHeader}>
        <Text style={styles.stepTitle}>{STEP_TITLES[step - 1]}</Text>
        <View style={styles.stepDots}>
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <View
              key={i}
              style={[styles.stepDot, i + 1 <= step && styles.stepDotActive, i + 1 === step && styles.stepDotCurrent]}
            />
          ))}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {step === 1 && (
          <View style={styles.stepBody}>
            <Field label="Full Name *" value={form.name} onChangeText={(v) => update("name", v)} placeholder="e.g. Rahul Sharma" />
            <Field label="Email Address *" value={form.email} onChangeText={(v) => update("email", v)} placeholder="you@example.com" keyboardType="email-address" />
            <Field label="Mobile Number *" value={form.phone} onChangeText={(v) => update("phone", v)} placeholder="+91 98765 43210" keyboardType="phone-pad" />
            <View style={cs.fieldContainer}>
              <Text style={cs.fieldLabel}>Country *</Text>
              <ChipSelector options={COUNTRIES} selected={form.country} onToggle={(v) => update("country", v)} multi={false} />
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepBody}>
            <View style={cs.fieldContainer}>
              <Text style={cs.fieldLabel}>Gender</Text>
              <ChipSelector options={["Male", "Female", "Other"]} selected={form.gender} onToggle={(v) => update("gender", v)} multi={false} />
            </View>
            <Field label="Date of Birth" value={form.dob} onChangeText={(v) => update("dob", v)} placeholder="YYYY-MM-DD" />
            <Field label="City *" value={form.city} onChangeText={(v) => update("city", v)} placeholder="e.g. Mumbai" />
            <Field label="Postcode" value={form.postcode} onChangeText={(v) => update("postcode", v)} placeholder="e.g. 400001" keyboardType="numeric" />
            <View style={cs.fieldContainer}>
              <Text style={cs.fieldLabel}>Languages Spoken</Text>
              <ChipSelector options={LANGUAGES} selected={form.languages} onToggle={(v) => toggleArr("languages", v)} />
            </View>
          </View>
        )}

        {step === 3 && (
          <View style={styles.stepBody}>
            <View style={cs.fieldContainer}>
              <Text style={cs.fieldLabel}>Playing Role *</Text>
              <ChipSelector options={PLAYING_ROLES} selected={form.playingRole} onToggle={(v) => update("playingRole", v)} multi={false} />
            </View>
            <View style={cs.fieldContainer}>
              <Text style={cs.fieldLabel}>Batting Style</Text>
              <ChipSelector options={BATTING_STYLES} selected={form.battingStyle} onToggle={(v) => update("battingStyle", v)} multi={false} />
            </View>
            <View style={cs.fieldContainer}>
              <Text style={cs.fieldLabel}>Bowling Style</Text>
              <ChipSelector options={BOWLING_STYLES} selected={form.bowlingStyle} onToggle={(v) => update("bowlingStyle", v)} multi={false} />
            </View>
            <Field label="Years of Experience" value={form.yearsExperience} onChangeText={(v) => update("yearsExperience", v)} placeholder="e.g. 8" keyboardType="numeric" />
            <View style={cs.fieldContainer}>
              <Text style={cs.fieldLabel}>Coaching Level *</Text>
              <ChipSelector options={COACHING_LEVELS} selected={form.coachingLevel} onToggle={(v) => update("coachingLevel", v)} multi={false} />
            </View>
            <View style={cs.fieldContainer}>
              <Text style={cs.fieldLabel}>Special Skills</Text>
              <ChipSelector options={SPECIAL_SKILLS} selected={form.specialSkills} onToggle={(v) => toggleArr("specialSkills", v)} />
            </View>
          </View>
        )}

        {step === 4 && (
          <View style={styles.stepBody}>
            <View style={cs.fieldContainer}>
              <Text style={cs.fieldLabel}>Highest Level Played *</Text>
              <ChipSelector options={HIGHEST_LEVELS} selected={form.highestLevel} onToggle={(v) => update("highestLevel", v)} multi={false} />
            </View>
            <View style={cs.fieldContainer}>
              <Text style={cs.fieldLabel}>Certifications Held</Text>
              <ChipSelector options={CERTIFICATIONS} selected={form.certifications} onToggle={(v) => toggleArr("certifications", v)} />
            </View>
            <Field label="Past Teams / Academies" value={form.pastTeams} onChangeText={(v) => update("pastTeams", v)} placeholder="e.g. Mumbai Under-23, Cricket Academy..." multiline />
            <Field label="Achievements" value={form.achievements} onChangeText={(v) => update("achievements", v)} placeholder="e.g. State championship 2022..." multiline />
          </View>
        )}

        {step === 5 && (
          <View style={styles.stepBody}>
            <Text style={styles.uploadNote}>
              Upload your documents to verify your identity and credentials. Mandatory items are required for approval.
            </Text>
            <UploadItem
              icon="camera"
              label="Profile Photo"
              description="Clear headshot, face visible"
              required
              checked={form.hasProfilePhoto}
              onToggle={() => { update("hasProfilePhoto", !form.hasProfilePhoto); Haptics.selectionAsync(); }}
            />
            <UploadItem
              icon="id-card"
              label="ID Proof"
              description="Aadhaar, Passport, Driving License, etc."
              required
              checked={form.hasIdProof}
              onToggle={() => { update("hasIdProof", !form.hasIdProof); Haptics.selectionAsync(); }}
            />
            <UploadItem
              icon="ribbon"
              label="Coaching Certificates"
              description="BCCI / CA / ECB certified documents"
              required={false}
              checked={form.hasCertificates}
              onToggle={() => { update("hasCertificates", !form.hasCertificates); Haptics.selectionAsync(); }}
            />
            <UploadItem
              icon="videocam"
              label="Action Videos"
              description="Batting/bowling clips (strongly recommended)"
              required={false}
              checked={form.hasActionVideos}
              onToggle={() => { update("hasActionVideos", !form.hasActionVideos); Haptics.selectionAsync(); }}
            />
            <View style={styles.uploadTip}>
              <Ionicons name="information-circle-outline" size={16} color={C.primary} />
              <Text style={styles.uploadTipText}>
                Coaches with action videos get 2× more bookings on average.
              </Text>
            </View>
          </View>
        )}

        {step === 6 && (
          <View style={styles.stepBody}>
            <View style={cs.fieldContainer}>
              <Text style={cs.fieldLabel}>Available Days *</Text>
              <View style={styles.daysRow}>
                {DAYS.map((day) => {
                  const isSelected = form.availableDays.includes(day);
                  return (
                    <Pressable
                      key={day}
                      style={[styles.dayChip, isSelected && styles.dayChipActive]}
                      onPress={() => { toggleArr("availableDays", day); Haptics.selectionAsync(); }}
                    >
                      <Text style={[styles.dayChipText, isSelected && styles.dayChipTextActive]}>{day}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
            <View style={cs.fieldContainer}>
              <Text style={cs.fieldLabel}>Time Slots</Text>
              <View style={styles.slotRow}>
                <Pressable
                  style={[styles.slotChip, form.morningSlots && styles.slotChipActive]}
                  onPress={() => { update("morningSlots", !form.morningSlots); Haptics.selectionAsync(); }}
                >
                  <Text style={styles.slotEmoji}>🌅</Text>
                  <View>
                    <Text style={[styles.slotLabel, form.morningSlots && styles.slotLabelActive]}>Morning</Text>
                    <Text style={styles.slotTime}>6:00 – 9:00 AM</Text>
                  </View>
                  {form.morningSlots && <Ionicons name="checkmark-circle" size={18} color={C.primary} />}
                </Pressable>
                <Pressable
                  style={[styles.slotChip, form.eveningSlots && styles.slotChipActive]}
                  onPress={() => { update("eveningSlots", !form.eveningSlots); Haptics.selectionAsync(); }}
                >
                  <Text style={styles.slotEmoji}>🌆</Text>
                  <View>
                    <Text style={[styles.slotLabel, form.eveningSlots && styles.slotLabelActive]}>Evening</Text>
                    <Text style={styles.slotTime}>5:00 – 8:00 PM</Text>
                  </View>
                  {form.eveningSlots && <Ionicons name="checkmark-circle" size={18} color={C.primary} />}
                </Pressable>
              </View>
            </View>
            <View style={cs.fieldContainer}>
              <Text style={cs.fieldLabel}>Session Types *</Text>
              <ChipSelector options={SESSION_TYPES} selected={form.sessionTypes} onToggle={(v) => toggleArr("sessionTypes", v)} />
            </View>
          </View>
        )}

        {step === 7 && (
          <View style={styles.stepBody}>
            <View style={cs.fieldContainer}>
              <Text style={cs.fieldLabel}>Coaching Mode *</Text>
              <Text style={styles.modeHint}>Select all that apply</Text>
              {COACHING_MODES.map((mode) => {
                const isSelected = form.coachingModes.includes(mode);
                const icons: Record<string, string> = {
                  "Ground-based": "baseball",
                  "Online coaching": "videocam",
                  "Home visits": "home",
                };
                return (
                  <Pressable
                    key={mode}
                    style={[styles.modeCard, isSelected && styles.modeCardActive]}
                    onPress={() => { toggleArr("coachingModes", mode); Haptics.selectionAsync(); }}
                  >
                    <View style={[styles.modeIcon, isSelected && styles.modeIconActive]}>
                      <Ionicons name={icons[mode] as any} size={20} color={isSelected ? "#fff" : C.primary} />
                    </View>
                    <Text style={[styles.modeLabel, isSelected && styles.modeLabelActive]}>{mode}</Text>
                    {isSelected && <Ionicons name="checkmark-circle" size={20} color={C.primary} />}
                  </Pressable>
                );
              })}
            </View>
            <Field
              label="Service Radius (km)"
              value={form.serviceRadius}
              onChangeText={(v) => update("serviceRadius", v)}
              placeholder="e.g. 10"
              keyboardType="numeric"
            />
          </View>
        )}

        {step === 8 && (
          <View style={styles.stepBody}>
            <View style={styles.submitBanner}>
              <Ionicons name="shield-checkmark" size={32} color={C.primary} />
              <Text style={styles.submitBannerTitle}>Ready to Submit!</Text>
              <Text style={styles.submitBannerSub}>
                Your application will be reviewed by our admin team within 2–3 business days. You'll be notified once a decision is made.
              </Text>
            </View>

            <ReviewSummaryRow label="Name" value={form.name} />
            <ReviewSummaryRow label="Contact" value={`${form.email} · ${form.phone}`} />
            <ReviewSummaryRow label="Location" value={`${form.city}, ${form.country}`} />
            <ReviewSummaryRow label="Role" value={`${form.playingRole} · ${form.highestLevel} level`} />
            <ReviewSummaryRow label="Experience" value={`${form.yearsExperience} years · ${form.coachingLevel}`} />
            <ReviewSummaryRow
              label="Certifications"
              value={form.certifications.length > 0 ? form.certifications.join(", ") : "None"}
            />
            <ReviewSummaryRow
              label="Availability"
              value={`${form.availableDays.join(", ")} · ${[form.morningSlots && "Morning", form.eveningSlots && "Evening"].filter(Boolean).join(" & ") || "No slots"}`}
            />
            <ReviewSummaryRow label="Modes" value={form.coachingModes.join(", ") || "None"} />
            <ReviewSummaryRow
              label="Documents"
              value={[
                form.hasProfilePhoto && "Photo ✓",
                form.hasIdProof && "ID ✓",
                form.hasCertificates && "Cert ✓",
                form.hasActionVideos && "Video ✓",
              ].filter(Boolean).join(" · ") || "None"}
            />

            <View style={styles.statusLifecycle}>
              <Text style={styles.lifecycleTitle}>What Happens Next</Text>
              {[
                { status: "Submitted", desc: "Your application is in the review queue", icon: "time-outline", active: true },
                { status: "Admin Review", desc: "Team verifies your profile & documents", icon: "eye-outline", active: false },
                { status: "Decision", desc: "Approve, request changes, or reject", icon: "clipboard-outline", active: false },
                { status: "Go Live", desc: "Profile visible to users on CricCoach", icon: "checkmark-circle-outline", active: false },
              ].map((item, i) => (
                <View key={i} style={styles.lifecycleItem}>
                  <View style={[styles.lifecycleIcon, item.active && styles.lifecycleIconActive]}>
                    <Ionicons name={item.icon as any} size={16} color={item.active ? "#fff" : C.textMuted} />
                  </View>
                  {i < 3 && <View style={styles.lifecycleLine} />}
                  <View style={styles.lifecycleInfo}>
                    <Text style={styles.lifecycleStatus}>{item.status}</Text>
                    <Text style={styles.lifecycleDesc}>{item.desc}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 10 }]}>
        <View style={styles.footerButtons}>
          {step > 1 && (
            <Pressable style={styles.backBtnFooter} onPress={goBack}>
              <Ionicons name="arrow-back" size={18} color={C.primary} />
              <Text style={styles.backBtnText}>Back</Text>
            </Pressable>
          )}
          <Pressable
            style={({ pressed }) => [styles.nextBtn, pressed && { opacity: 0.85 }, step === 1 && styles.nextBtnFull]}
            onPress={goNext}
            disabled={isSubmitting}
          >
            {step === TOTAL_STEPS ? (
              <>
                <Ionicons name="send" size={18} color="#fff" />
                <Text style={styles.nextBtnText}>{isSubmitting ? "Submitting..." : "Submit for Review"}</Text>
              </>
            ) : (
              <>
                <Text style={styles.nextBtnText}>Next</Text>
                <Ionicons name="arrow-forward" size={18} color="#fff" />
              </>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function UploadItem({
  icon, label, description, required, checked, onToggle,
}: {
  icon: string; label: string; description: string; required: boolean; checked: boolean; onToggle: () => void;
}) {
  return (
    <Pressable style={[styles.uploadItem, checked && styles.uploadItemActive]} onPress={onToggle}>
      <View style={[styles.uploadIcon, checked && styles.uploadIconActive]}>
        <Ionicons name={icon as any} size={20} color={checked ? "#fff" : C.primary} />
      </View>
      <View style={styles.uploadInfo}>
        <View style={styles.uploadLabelRow}>
          <Text style={styles.uploadLabel}>{label}</Text>
          {required && (
            <View style={styles.requiredBadge}>
              <Text style={styles.requiredBadgeText}>Required</Text>
            </View>
          )}
        </View>
        <Text style={styles.uploadDescription}>{description}</Text>
      </View>
      <View style={[styles.uploadCheck, checked && styles.uploadCheckActive]}>
        {checked && <Ionicons name="checkmark" size={14} color="#fff" />}
      </View>
    </Pressable>
  );
}

function ReviewSummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.reviewRow}>
      <Text style={styles.reviewLabel}>{label}</Text>
      <Text style={styles.reviewValue}>{value || "—"}</Text>
    </View>
  );
}

const cs = StyleSheet.create({
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },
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
  fieldContainer: { gap: 6, marginBottom: 4 },
  fieldLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text },
  fieldInput: {
    backgroundColor: C.backgroundCard,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: C.text,
    borderWidth: 1,
    borderColor: C.border,
  },
  fieldInputMulti: { minHeight: 90, textAlignVertical: "top" },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
    backgroundColor: C.backgroundCard,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: { flex: 1, alignItems: "center" },
  headerTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: C.text },
  headerSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 1 },
  stepIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#EDF7F1",
    alignItems: "center",
    justifyContent: "center",
  },
  progressTrack: { height: 3, backgroundColor: C.border },
  progressFill: { height: "100%", backgroundColor: C.primary, borderRadius: 2 },
  stepHeader: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12, gap: 8 },
  stepTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: C.text },
  stepDots: { flexDirection: "row", gap: 5 },
  stepDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.border },
  stepDotActive: { backgroundColor: C.primary, opacity: 0.4 },
  stepDotCurrent: { opacity: 1, width: 16 },
  content: { paddingBottom: 20 },
  stepBody: { paddingHorizontal: 20, gap: 16 },
  uploadNote: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textMuted, lineHeight: 20 },
  uploadItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: C.backgroundCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  uploadItemActive: { borderColor: C.primary, backgroundColor: "#EDF7F1" },
  uploadIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#EDF7F1",
    alignItems: "center",
    justifyContent: "center",
  },
  uploadIconActive: { backgroundColor: C.primary },
  uploadInfo: { flex: 1, gap: 4 },
  uploadLabelRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  uploadLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.text },
  requiredBadge: { backgroundColor: "#FEE2E2", borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  requiredBadgeText: { fontSize: 10, fontFamily: "Inter_700Bold", color: C.error },
  uploadDescription: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
  uploadCheck: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadCheckActive: { backgroundColor: C.primary, borderColor: C.primary },
  uploadTip: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#EDF7F1",
    borderRadius: 10,
    padding: 12,
  },
  uploadTipText: { flex: 1, fontSize: 13, fontFamily: "Inter_500Medium", color: C.primary },
  daysRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },
  dayChip: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.backgroundSecondary,
    borderWidth: 1,
    borderColor: C.border,
  },
  dayChipActive: { backgroundColor: C.primary, borderColor: C.primary },
  dayChipText: { fontSize: 12, fontFamily: "Inter_700Bold", color: C.textMuted },
  dayChipTextActive: { color: "#fff" },
  slotRow: { flexDirection: "row", gap: 10, marginTop: 6 },
  slotChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: C.backgroundCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  slotChipActive: { borderColor: C.primary, backgroundColor: "#EDF7F1" },
  slotEmoji: { fontSize: 20 },
  slotLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text },
  slotLabelActive: { color: C.primary },
  slotTime: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  modeHint: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted, marginBottom: 8 },
  modeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: C.backgroundCard,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 8,
  },
  modeCardActive: { borderColor: C.primary, backgroundColor: "#EDF7F1" },
  modeIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#EDF7F1",
    alignItems: "center",
    justifyContent: "center",
  },
  modeIconActive: { backgroundColor: C.primary },
  modeLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.text },
  modeLabelActive: { color: C.primary },
  submitBanner: {
    alignItems: "center",
    gap: 10,
    backgroundColor: "#EDF7F1",
    borderRadius: 16,
    padding: 24,
    marginBottom: 8,
  },
  submitBannerTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: C.primary },
  submitBannerSub: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textSecondary, textAlign: "center", lineHeight: 22 },
  reviewRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    gap: 8,
  },
  reviewLabel: { width: 110, fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  reviewValue: { flex: 1, fontSize: 13, fontFamily: "Inter_500Medium", color: C.text },
  statusLifecycle: {
    backgroundColor: C.backgroundCard,
    borderRadius: 16,
    padding: 16,
    gap: 0,
    marginTop: 8,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  lifecycleTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text, marginBottom: 16 },
  lifecycleItem: { flexDirection: "row", alignItems: "flex-start", gap: 14, position: "relative", marginBottom: 24 },
  lifecycleIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  lifecycleIconActive: { backgroundColor: C.primary },
  lifecycleLine: {
    position: "absolute",
    left: 17,
    top: 36,
    width: 2,
    height: 24,
    backgroundColor: C.border,
  },
  lifecycleInfo: { flex: 1, paddingTop: 4 },
  lifecycleStatus: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.text },
  lifecycleDesc: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 2 },
  footer: {
    backgroundColor: C.backgroundCard,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  footerButtons: { flexDirection: "row", gap: 10 },
  backBtnFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.primary,
  },
  backBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.primary },
  nextBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingVertical: 15,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  nextBtnFull: {},
  nextBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
});
