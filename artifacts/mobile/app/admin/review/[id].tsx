import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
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
import colors from "@/constants/colors";
import { useOnboarding } from "@/contexts/OnboardingContext";
import { TIERS } from "@/utils/pricing";
import type { Tier } from "@/utils/pricing";

const C = colors.light;

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function ReviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { pendingApplications, approveApplication, rejectApplication, requestChanges } = useOnboarding();

  const app = pendingApplications.find((a) => a.id === id);

  const [selectedTier, setSelectedTier] = useState<Tier>(2);
  const [rejectReason, setRejectReason] = useState("");
  const [changesFeedback, setChangesFeedback] = useState("");
  const [activeAction, setActiveAction] = useState<"approve" | "reject" | "changes" | null>(null);

  if (!app) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Application not found</Text>
      </View>
    );
  }

  const isActionable = app.status === "pending";
  const baseIndia = TIERS[selectedTier].baseIndia;
  const baseAustralia = TIERS[selectedTier].baseAustralia;

  const handleApprove = () => {
    Alert.alert(
      "Approve Coach",
      `Assign ${app.name} as ${TIERS[selectedTier].label} (${TIERS[selectedTier].description})?\n\nPricing: ₹${baseIndia.toLocaleString()}/hr (India) · A$${baseAustralia}/hr (Australia)`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Approve",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            approveApplication(app.id, selectedTier);
            Alert.alert("Approved!", `${app.name} is now live on the platform as ${TIERS[selectedTier].label}.`, [
              { text: "Back to Queue", onPress: () => router.back() },
            ]);
          },
        },
      ]
    );
  };

  const handleReject = () => {
    if (!rejectReason.trim()) {
      Alert.alert("Required", "Please provide a rejection reason.");
      return;
    }
    Alert.alert("Reject Application", `Reject ${app.name}'s application?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reject",
        style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          rejectApplication(app.id, rejectReason.trim());
          Alert.alert("Rejected", "Application has been rejected.", [
            { text: "Back to Queue", onPress: () => router.back() },
          ]);
        },
      },
    ]);
  };

  const handleRequestChanges = () => {
    if (!changesFeedback.trim()) {
      Alert.alert("Required", "Please provide feedback for the coach.");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    requestChanges(app.id, changesFeedback.trim());
    Alert.alert("Feedback Sent", "The coach will be notified to update their application.", [
      { text: "Back to Queue", onPress: () => router.back() },
    ]);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 60 : insets.bottom + 60 }}
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileAvatarText}>{app.name[0]}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{app.name}</Text>
            <Text style={styles.profileLocation}>{app.city}, {app.country}</Text>
            <View style={styles.profileMeta}>
              <Text style={styles.profileMetaText}>{app.email}</Text>
              <Text style={styles.profileMetaText}>·</Text>
              <Text style={styles.profileMetaText}>{app.phone}</Text>
            </View>
          </View>
          <View style={styles.docsStatus}>
            <DocStatusDot ok={app.hasProfilePhoto} label="Photo" />
            <DocStatusDot ok={app.hasIdProof} label="ID" />
            <DocStatusDot ok={app.hasCertificates} label="Cert" />
            <DocStatusDot ok={app.hasActionVideos} label="Video" />
          </View>
        </View>

        {/* Status Banner */}
        {!isActionable && (
          <View style={[styles.statusBanner, {
            backgroundColor: app.status === "approved" ? "#EDF7F1" : app.status === "rejected" ? "#FEF2F2" : "#E0F2FE"
          }]}>
            <Ionicons
              name={app.status === "approved" ? "checkmark-circle" : app.status === "rejected" ? "close-circle" : "refresh-circle"}
              size={20}
              color={app.status === "approved" ? C.primary : app.status === "rejected" ? C.error : "#0284C7"}
            />
            <View>
              <Text style={styles.statusBannerTitle}>
                {app.status === "approved" ? "Application Approved" : app.status === "rejected" ? "Application Rejected" : "Changes Requested"}
                {app.tier ? ` · ${TIERS[app.tier].label}` : ""}
              </Text>
              {app.adminNote && <Text style={styles.statusBannerNote}>{app.adminNote}</Text>}
            </View>
          </View>
        )}

        {/* Coaching Experience */}
        <SectionCard title="Coaching Profile">
          <InfoRow icon="person-outline" label="Playing Role" value={app.playingRole} />
          <InfoRow icon="baseball-outline" label="Batting Style" value={app.battingStyle} />
          <InfoRow icon="flash-outline" label="Bowling Style" value={app.bowlingStyle} />
          <InfoRow icon="trophy-outline" label="Highest Level" value={app.highestLevel} />
          <InfoRow icon="time-outline" label="Experience" value={`${app.yearsExperience} years`} />
          <InfoRow icon="star-outline" label="Coaching Level" value={app.coachingLevel} />
          <View style={styles.skillsRow}>
            <Text style={styles.infoLabel}>Special Skills</Text>
            <View style={styles.skillsChips}>
              {app.specialSkills.map((s) => (
                <View key={s} style={styles.skillChip}>
                  <Text style={styles.skillChipText}>{s}</Text>
                </View>
              ))}
            </View>
          </View>
        </SectionCard>

        {/* Credentials */}
        <SectionCard title="Credentials & Experience">
          {app.certifications.map((cert) => (
            <View key={cert} style={styles.certItem}>
              <Ionicons name="ribbon" size={16} color={C.gold} />
              <Text style={styles.certText}>{cert}</Text>
            </View>
          ))}
          <InfoRow icon="people-outline" label="Past Teams" value={app.pastTeams} />
          <InfoRow icon="medal-outline" label="Achievements" value={app.achievements} />
        </SectionCard>

        {/* Availability */}
        <SectionCard title="Availability">
          <View style={styles.daysRow}>
            {DAYS.map((day) => {
              const active = app.availableDays.includes(day);
              return (
                <View key={day} style={[styles.dayChip, active ? styles.dayChipActive : styles.dayChipInactive]}>
                  <Text style={[styles.dayChipText, active ? styles.dayChipTextActive : styles.dayChipTextInactive]}>
                    {day}
                  </Text>
                </View>
              );
            })}
          </View>
          <View style={styles.slotsRow}>
            <SlotBadge label="🌅 Morning (6–9 AM)" active={app.morningSlots} />
            <SlotBadge label="🌆 Evening (5–8 PM)" active={app.eveningSlots} />
          </View>
          <View style={styles.sessionTypesRow}>
            {app.sessionTypes.map((s) => (
              <View key={s} style={styles.sessionTypeChip}>
                <Ionicons name="people-outline" size={12} color={C.primary} />
                <Text style={styles.sessionTypeText}>{s}</Text>
              </View>
            ))}
          </View>
        </SectionCard>

        {/* Location */}
        <SectionCard title="Coaching Mode">
          <View style={styles.modesRow}>
            {app.coachingModes.map((mode) => (
              <View key={mode} style={styles.modeChip}>
                <Ionicons name="location-outline" size={12} color={C.primary} />
                <Text style={styles.modeText}>{mode}</Text>
              </View>
            ))}
          </View>
          <InfoRow icon="navigate-outline" label="Service Radius" value={`${app.serviceRadius} km`} />
        </SectionCard>

        {/* Languages */}
        <SectionCard title="Languages">
          <View style={styles.langRow}>
            {app.languages.map((lang) => (
              <View key={lang} style={styles.langChip}>
                <Text style={styles.langChipText}>{lang}</Text>
              </View>
            ))}
          </View>
        </SectionCard>

        {/* Admin Actions */}
        {isActionable && (
          <View style={styles.actionsContainer}>
            <Text style={styles.actionsTitle}>Admin Actions</Text>

            {/* Approve */}
            <View style={styles.actionCard}>
              <Pressable
                style={styles.actionHeader}
                onPress={() => {
                  setActiveAction(activeAction === "approve" ? null : "approve");
                  Haptics.selectionAsync();
                }}
              >
                <View style={styles.actionHeaderLeft}>
                  <View style={[styles.actionIcon, { backgroundColor: "#EDF7F1" }]}>
                    <Ionicons name="checkmark-circle" size={20} color={C.primary} />
                  </View>
                  <View>
                    <Text style={styles.actionTitle}>Approve Application</Text>
                    <Text style={styles.actionSubtitle}>Assign tier and activate on platform</Text>
                  </View>
                </View>
                <Ionicons
                  name={activeAction === "approve" ? "chevron-up" : "chevron-down"}
                  size={16}
                  color={C.textMuted}
                />
              </Pressable>

              {activeAction === "approve" && (
                <View style={styles.actionBody}>
                  <Text style={styles.tierAssignLabel}>Assign Tier (controls pricing)</Text>
                  <View style={styles.tierGrid}>
                    {([1, 2, 3, 4] as Tier[]).map((tier) => {
                      const info = TIERS[tier];
                      const isSelected = selectedTier === tier;
                      return (
                        <Pressable
                          key={tier}
                          style={[styles.tierCard, isSelected && styles.tierCardActive, { borderColor: isSelected ? info.color : C.border }]}
                          onPress={() => { setSelectedTier(tier); Haptics.selectionAsync(); }}
                        >
                          <View style={[styles.tierCardTop, { backgroundColor: info.bg }]}>
                            <Text style={[styles.tierCardLabel, { color: info.color }]}>{info.label}</Text>
                            <Text style={[styles.tierCardDesc, { color: info.color }]}>{info.description}</Text>
                          </View>
                          <View style={styles.tierCardPricing}>
                            <Text style={styles.tierCardPrice}>₹{info.baseIndia.toLocaleString()}</Text>
                            <Text style={styles.tierCardPriceCurrency}>/hr India</Text>
                          </View>
                          <View style={styles.tierCardPricing}>
                            <Text style={styles.tierCardPrice}>A${info.baseAustralia}</Text>
                            <Text style={styles.tierCardPriceCurrency}>/hr AUS</Text>
                          </View>
                          {isSelected && (
                            <View style={styles.tierCardCheck}>
                              <Ionicons name="checkmark-circle" size={16} color={info.color} />
                            </View>
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                  <View style={styles.tierSummary}>
                    <Ionicons name="information-circle-outline" size={14} color={C.textMuted} />
                    <Text style={styles.tierSummaryText}>
                      {app.country === "India"
                        ? `Assigned pricing: ₹${baseIndia.toLocaleString()}/hr (+ surge & add-ons)`
                        : `Assigned pricing: A$${baseAustralia}/hr (+ surge & add-ons)`}
                    </Text>
                  </View>
                  <Pressable
                    style={({ pressed }) => [styles.approveBtn, pressed && { opacity: 0.85 }]}
                    onPress={handleApprove}
                  >
                    <Ionicons name="checkmark-circle" size={18} color="#fff" />
                    <Text style={styles.approveBtnText}>
                      Approve as {TIERS[selectedTier].label}
                    </Text>
                  </Pressable>
                </View>
              )}
            </View>

            {/* Request Changes */}
            <View style={styles.actionCard}>
              <Pressable
                style={styles.actionHeader}
                onPress={() => {
                  setActiveAction(activeAction === "changes" ? null : "changes");
                  Haptics.selectionAsync();
                }}
              >
                <View style={styles.actionHeaderLeft}>
                  <View style={[styles.actionIcon, { backgroundColor: "#E0F2FE" }]}>
                    <Ionicons name="refresh-circle" size={20} color="#0284C7" />
                  </View>
                  <View>
                    <Text style={styles.actionTitle}>Request Changes</Text>
                    <Text style={styles.actionSubtitle}>Send feedback to the coach</Text>
                  </View>
                </View>
                <Ionicons
                  name={activeAction === "changes" ? "chevron-up" : "chevron-down"}
                  size={16}
                  color={C.textMuted}
                />
              </Pressable>

              {activeAction === "changes" && (
                <View style={styles.actionBody}>
                  <Text style={styles.feedbackLabel}>Feedback for coach</Text>
                  <View style={styles.quickFeedback}>
                    {[
                      "Upload clearer certificate",
                      "Add coaching experience details",
                      "Provide clearer headshot photo",
                      "Upload action video clips",
                    ].map((template) => (
                      <Pressable
                        key={template}
                        style={styles.feedbackTemplate}
                        onPress={() => { setChangesFeedback(template); Haptics.selectionAsync(); }}
                      >
                        <Text style={styles.feedbackTemplateText}>{template}</Text>
                      </Pressable>
                    ))}
                  </View>
                  <TextInput
                    style={styles.feedbackInput}
                    placeholder="Or type custom feedback..."
                    placeholderTextColor={C.textMuted}
                    value={changesFeedback}
                    onChangeText={setChangesFeedback}
                    multiline
                    numberOfLines={3}
                  />
                  <Pressable
                    style={({ pressed }) => [styles.changesBtn, pressed && { opacity: 0.85 }]}
                    onPress={handleRequestChanges}
                  >
                    <Ionicons name="send" size={16} color="#0284C7" />
                    <Text style={styles.changesBtnText}>Send Feedback</Text>
                  </Pressable>
                </View>
              )}
            </View>

            {/* Reject */}
            <View style={styles.actionCard}>
              <Pressable
                style={styles.actionHeader}
                onPress={() => {
                  setActiveAction(activeAction === "reject" ? null : "reject");
                  Haptics.selectionAsync();
                }}
              >
                <View style={styles.actionHeaderLeft}>
                  <View style={[styles.actionIcon, { backgroundColor: "#FEF2F2" }]}>
                    <Ionicons name="close-circle" size={20} color={C.error} />
                  </View>
                  <View>
                    <Text style={styles.actionTitle}>Reject Application</Text>
                    <Text style={styles.actionSubtitle}>Block this application permanently</Text>
                  </View>
                </View>
                <Ionicons
                  name={activeAction === "reject" ? "chevron-up" : "chevron-down"}
                  size={16}
                  color={C.textMuted}
                />
              </Pressable>

              {activeAction === "reject" && (
                <View style={styles.actionBody}>
                  <Text style={styles.feedbackLabel}>Rejection reason (required)</Text>
                  <View style={styles.quickFeedback}>
                    {[
                      "Insufficient documentation",
                      "Invalid certification",
                      "Does not meet experience requirements",
                      "Failed background verification",
                    ].map((reason) => (
                      <Pressable
                        key={reason}
                        style={[styles.feedbackTemplate, styles.rejectTemplate]}
                        onPress={() => { setRejectReason(reason); Haptics.selectionAsync(); }}
                      >
                        <Text style={[styles.feedbackTemplateText, { color: C.error }]}>{reason}</Text>
                      </Pressable>
                    ))}
                  </View>
                  <TextInput
                    style={styles.feedbackInput}
                    placeholder="Or type reason..."
                    placeholderTextColor={C.textMuted}
                    value={rejectReason}
                    onChangeText={setRejectReason}
                    multiline
                    numberOfLines={2}
                  />
                  <Pressable
                    style={({ pressed }) => [styles.rejectBtn, pressed && { opacity: 0.85 }]}
                    onPress={handleReject}
                  >
                    <Ionicons name="close-circle" size={16} color="#fff" />
                    <Text style={styles.rejectBtnText}>Reject Application</Text>
                  </Pressable>
                </View>
              )}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon as any} size={15} color={C.textMuted} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function DocStatusDot({ ok, label }: { ok: boolean; label: string }) {
  return (
    <View style={styles.docDot}>
      <View style={[styles.docDotCircle, { backgroundColor: ok ? C.primary : C.error }]} />
      <Text style={styles.docDotLabel}>{label}</Text>
    </View>
  );
}

function SlotBadge({ label, active }: { label: string; active: boolean }) {
  return (
    <View style={[styles.slotBadge, active ? styles.slotBadgeActive : styles.slotBadgeInactive]}>
      <Text style={[styles.slotBadgeText, !active && { color: C.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center" },
  notFoundText: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: C.textMuted },
  profileHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    backgroundColor: C.backgroundCard,
    margin: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  profileAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  profileAvatarText: { fontSize: 24, fontFamily: "Inter_700Bold", color: "#fff" },
  profileInfo: { flex: 1, gap: 3 },
  profileName: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.text },
  profileLocation: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.primary },
  profileMeta: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
  profileMetaText: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  docsStatus: { alignItems: "flex-end", gap: 6 },
  docDot: { flexDirection: "row", alignItems: "center", gap: 4 },
  docDotCircle: { width: 8, height: 8, borderRadius: 4 },
  docDotLabel: { fontSize: 10, fontFamily: "Inter_500Medium", color: C.textMuted },
  statusBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    padding: 14,
  },
  statusBannerTitle: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.text },
  statusBannerNote: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textSecondary, marginTop: 2 },
  sectionCard: {
    backgroundColor: C.backgroundCard,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    padding: 16,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text, marginBottom: 12 },
  sectionBody: { gap: 10 },
  infoRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  infoLabel: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textMuted, minWidth: 100 },
  infoValue: { flex: 1, fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.text },
  skillsRow: { gap: 6 },
  skillsChips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  skillChip: { backgroundColor: "#EDF7F1", borderRadius: 6, paddingHorizontal: 9, paddingVertical: 4 },
  skillChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: C.primary },
  certItem: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#FFF8E7", borderRadius: 8, padding: 10 },
  certText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.text },
  daysRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  dayChip: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  dayChipActive: { backgroundColor: C.primary },
  dayChipInactive: { backgroundColor: C.backgroundSecondary },
  dayChipText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  dayChipTextActive: { color: "#fff" },
  dayChipTextInactive: { color: C.textMuted },
  slotsRow: { flexDirection: "row", gap: 8 },
  slotBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7 },
  slotBadgeActive: { backgroundColor: "#EDF7F1" },
  slotBadgeInactive: { backgroundColor: C.backgroundSecondary },
  slotBadgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: C.primary },
  sessionTypesRow: { flexDirection: "row", gap: 8 },
  sessionTypeChip: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#E0F2FE", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  sessionTypeText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#0284C7" },
  modesRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  modeChip: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#EDF7F1", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  modeText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: C.primary },
  langRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  langChip: { backgroundColor: C.backgroundSecondary, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 7 },
  langChipText: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textSecondary },
  actionsContainer: { paddingHorizontal: 16, gap: 12 },
  actionsTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.text, marginBottom: 4 },
  actionCard: {
    backgroundColor: C.backgroundCard,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  actionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  actionHeaderLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  actionIcon: { width: 42, height: 42, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  actionTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.text },
  actionSubtitle: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted, marginTop: 1 },
  actionBody: { paddingHorizontal: 16, paddingBottom: 16, gap: 12, borderTopWidth: 1, borderTopColor: C.border },
  tierAssignLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.text, paddingTop: 12 },
  tierGrid: { flexDirection: "row", gap: 10 },
  tierCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: C.border,
    overflow: "hidden",
    position: "relative",
  },
  tierCardActive: { borderWidth: 2 },
  tierCardTop: { padding: 8, alignItems: "center" },
  tierCardLabel: { fontSize: 12, fontFamily: "Inter_700Bold" },
  tierCardDesc: { fontSize: 9, fontFamily: "Inter_400Regular", opacity: 0.8, textAlign: "center" },
  tierCardPricing: { flexDirection: "row", alignItems: "baseline", padding: 4, paddingHorizontal: 6 },
  tierCardPrice: { fontSize: 11, fontFamily: "Inter_700Bold", color: C.text },
  tierCardPriceCurrency: { fontSize: 8, fontFamily: "Inter_400Regular", color: C.textMuted, marginLeft: 2 },
  tierCardCheck: { position: "absolute", top: 4, right: 4 },
  tierSummary: { flexDirection: "row", alignItems: "flex-start", gap: 6, backgroundColor: C.backgroundSecondary, borderRadius: 8, padding: 10 },
  tierSummaryText: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textSecondary, flex: 1 },
  approveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingVertical: 14,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  approveBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  feedbackLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.text, paddingTop: 12 },
  quickFeedback: { gap: 6 },
  feedbackTemplate: {
    backgroundColor: "#E0F2FE",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  rejectTemplate: { backgroundColor: "#FEF2F2" },
  feedbackTemplateText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#0284C7" },
  feedbackInput: {
    backgroundColor: C.backgroundSecondary,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.text,
    borderWidth: 1,
    borderColor: C.border,
    minHeight: 80,
    textAlignVertical: "top",
  },
  changesBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#E0F2FE",
    borderRadius: 12,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: "#BAE6FD",
  },
  changesBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#0284C7" },
  rejectBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: C.error,
    borderRadius: 12,
    paddingVertical: 13,
  },
  rejectBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
});
