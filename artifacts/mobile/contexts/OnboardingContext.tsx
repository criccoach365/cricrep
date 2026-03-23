import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import type { Tier } from "@/utils/pricing";
import type { Country } from "@/contexts/AppContext";

export type ApplicationStatus =
  | "draft"
  | "pending"
  | "changes_required"
  | "approved"
  | "rejected";

export type CoachApplication = {
  id: string;
  submittedAt: string;
  status: ApplicationStatus;
  tier?: Tier;
  adminNote?: string;
  // Step 1: Account
  name: string;
  email: string;
  phone: string;
  // Step 2: Basic Profile
  dob: string;
  gender: string;
  city: string;
  postcode: string;
  country: Country;
  languages: string[];
  // Step 3: Coaching Profile
  playingRole: string;
  battingStyle: string;
  bowlingStyle: string;
  yearsExperience: number;
  coachingLevel: string;
  specialSkills: string[];
  // Step 4: Experience & Credentials
  highestLevel: string;
  certifications: string[];
  pastTeams: string;
  achievements: string;
  // Step 5: Uploads
  hasProfilePhoto: boolean;
  hasIdProof: boolean;
  hasCertificates: boolean;
  hasActionVideos: boolean;
  // Step 6: Availability
  availableDays: string[];
  morningSlots: boolean;
  eveningSlots: boolean;
  sessionTypes: string[];
  // Step 7: Location
  coachingModes: string[];
  serviceRadius: number;
};

export const MOCK_PENDING_APPLICATIONS: CoachApplication[] = [
  {
    id: "app1",
    submittedAt: "2026-03-20",
    status: "pending",
    name: "Arjun Mehta",
    email: "arjun.mehta@gmail.com",
    phone: "+91 98765 43210",
    dob: "1992-04-15",
    gender: "Male",
    city: "Pune",
    postcode: "411001",
    country: "India",
    languages: ["English", "Hindi", "Marathi"],
    playingRole: "Batsman",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm medium",
    yearsExperience: 9,
    coachingLevel: "Advanced",
    specialSkills: ["Batting technique", "Fast bowling"],
    highestLevel: "State",
    certifications: ["BCCI Level 2"],
    pastTeams: "Maharashtra Under-23, Pune District XI",
    achievements: "Maharashtra state championship 2019, Best batsman award district level 2021",
    hasProfilePhoto: true,
    hasIdProof: true,
    hasCertificates: true,
    hasActionVideos: false,
    availableDays: ["Mon", "Wed", "Fri", "Sat", "Sun"],
    morningSlots: true,
    eveningSlots: true,
    sessionTypes: ["1-on-1", "Group"],
    coachingModes: ["Ground-based", "Home visits"],
    serviceRadius: 15,
  },
  {
    id: "app2",
    submittedAt: "2026-03-21",
    status: "pending",
    name: "Luke Harrison",
    email: "luke.harrison@cricket.com.au",
    phone: "+61 412 345 678",
    dob: "1988-09-22",
    gender: "Male",
    city: "Adelaide",
    postcode: "5000",
    country: "Australia",
    languages: ["English"],
    playingRole: "All-rounder",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Right-arm fast",
    yearsExperience: 14,
    coachingLevel: "Advanced",
    specialSkills: ["Fast bowling", "Fitness training"],
    highestLevel: "International",
    certifications: ["CA Level 3", "High Performance Coach"],
    pastTeams: "South Australia Sheffield Shield, Adelaide Strikers Academy",
    achievements: "Sheffield Shield Championship 2015, ICC Level 3 certified 2018",
    hasProfilePhoto: true,
    hasIdProof: true,
    hasCertificates: true,
    hasActionVideos: true,
    availableDays: ["Tue", "Thu", "Sat", "Sun"],
    morningSlots: false,
    eveningSlots: true,
    sessionTypes: ["1-on-1"],
    coachingModes: ["Ground-based", "Online coaching"],
    serviceRadius: 20,
  },
  {
    id: "app3",
    submittedAt: "2026-03-22",
    status: "pending",
    name: "Sneha Rajan",
    email: "sneha.rajan@cricket.in",
    phone: "+91 99887 76655",
    dob: "1996-11-08",
    gender: "Female",
    city: "Chennai",
    postcode: "600001",
    country: "India",
    languages: ["English", "Tamil"],
    playingRole: "Wicketkeeper",
    battingStyle: "Right-hand bat",
    bowlingStyle: "N/A",
    yearsExperience: 6,
    coachingLevel: "Intermediate",
    specialSkills: ["Batting technique", "Spin bowling"],
    highestLevel: "District",
    certifications: ["BCCI Level 1"],
    pastTeams: "Tamil Nadu Women's Under-23",
    achievements: "State women's championship participant 2022",
    hasProfilePhoto: true,
    hasIdProof: true,
    hasCertificates: false,
    hasActionVideos: false,
    availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    morningSlots: true,
    eveningSlots: false,
    sessionTypes: ["1-on-1", "Group"],
    coachingModes: ["Ground-based"],
    serviceRadius: 10,
  },
];

type OnboardingContextType = {
  myApplication: CoachApplication | null;
  pendingApplications: CoachApplication[];
  submitApplication: (app: Omit<CoachApplication, "id" | "submittedAt" | "status">) => Promise<void>;
  approveApplication: (id: string, tier: Tier) => void;
  rejectApplication: (id: string, reason: string) => void;
  requestChanges: (id: string, feedback: string) => void;
};

const OnboardingContext = createContext<OnboardingContextType | null>(null);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [myApplication, setMyApplication] = useState<CoachApplication | null>(null);
  const [pendingApplications, setPendingApplications] = useState<CoachApplication[]>(
    MOCK_PENDING_APPLICATIONS
  );

  useEffect(() => {
    AsyncStorage.getItem("myCoachApplication").then((val) => {
      if (val) setMyApplication(JSON.parse(val));
    });
  }, []);

  const submitApplication = async (app: Omit<CoachApplication, "id" | "submittedAt" | "status">) => {
    const full: CoachApplication = {
      ...app,
      id: `app_${Date.now()}`,
      submittedAt: new Date().toISOString().split("T")[0],
      status: "pending",
    };
    setMyApplication(full);
    setPendingApplications((prev) => [full, ...prev]);
    await AsyncStorage.setItem("myCoachApplication", JSON.stringify(full));
  };

  const approveApplication = (id: string, tier: Tier) => {
    setPendingApplications((prev) =>
      prev.map((a) => a.id === id ? { ...a, status: "approved", tier } : a)
    );
    if (myApplication?.id === id) {
      const updated = { ...myApplication, status: "approved" as ApplicationStatus, tier };
      setMyApplication(updated);
      AsyncStorage.setItem("myCoachApplication", JSON.stringify(updated));
    }
  };

  const rejectApplication = (id: string, reason: string) => {
    setPendingApplications((prev) =>
      prev.map((a) => a.id === id ? { ...a, status: "rejected", adminNote: reason } : a)
    );
  };

  const requestChanges = (id: string, feedback: string) => {
    setPendingApplications((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: "changes_required", adminNote: feedback } : a
      )
    );
  };

  return (
    <OnboardingContext.Provider
      value={{
        myApplication,
        pendingApplications,
        submitApplication,
        approveApplication,
        rejectApplication,
        requestChanges,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error("useOnboarding must be used within OnboardingProvider");
  return ctx;
}
