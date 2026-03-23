import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import type { Tier } from "@/utils/pricing";
import { useAuth } from "@/contexts/AuthContext";

export type CoachSpecialty =
  | "Batting"
  | "Bowling"
  | "Fielding"
  | "Wicket Keeping"
  | "All-round"
  | "Fitness";

export type Country = "India" | "Australia";

export type Coach = {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  reviewCount: number;
  specialty: CoachSpecialty[];
  location: string;
  country: Country;
  tier: Tier;
  playingLevel: string;
  bio: string;
  experience: number;
  isAvailable: boolean;
  certifications: string[];
  totalSessions: number;
};

export type SessionStatus =
  | "upcoming"
  | "in-progress"
  | "completed"
  | "cancelled";

export type Session = {
  id: string;
  coachId: string;
  coachName: string;
  coachAvatar: string;
  coachTier: Tier;
  date: string;
  time: string;
  duration: number;
  specialty: CoachSpecialty;
  location: string;
  status: SessionStatus;
  basePrice: number;
  addOnsTotal: number;
  surgeMultiplier: number;
  commission: number;
  totalPrice: number;
  addOnIds: string[];
  notes?: string;
  isInstantBook?: boolean;
};

export type User = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  country: Country;
  totalSessions: number;
  memberSince: string;
};

type AppContextType = {
  user: User;
  coaches: Coach[];
  sessions: Session[];
  favoriteCoachIds: string[];
  selectedCountry: Country | "All";
  setSelectedCountry: (country: Country | "All") => void;
  bookSession: (session: Omit<Session, "id">) => Promise<void>;
  cancelSession: (sessionId: string) => Promise<void>;
  toggleFavorite: (coachId: string) => Promise<void>;
  isFavorite: (coachId: string) => boolean;
  instantBook: (country: Country) => Coach | null;
};

const AppContext = createContext<AppContextType | null>(null);

const MOCK_COACHES: Coach[] = [
  {
    id: "c1",
    name: "Rahul Dravid Jr.",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul",
    rating: 4.9,
    reviewCount: 312,
    specialty: ["Batting", "All-round"],
    location: "Bangalore",
    country: "India",
    tier: 3,
    playingLevel: "State / Ranji Trophy",
    bio: "Former state-level cricketer with 15 years of coaching experience. Specialist in technical batting and building solid foundations for young cricketers.",
    experience: 15,
    isAvailable: true,
    certifications: ["BCCI Level 3", "ECB Advanced"],
    totalSessions: 1240,
  },
  {
    id: "c2",
    name: "Virat Sharma",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Virat",
    rating: 4.8,
    reviewCount: 198,
    specialty: ["Batting", "Fitness"],
    location: "Mumbai",
    country: "India",
    tier: 4,
    playingLevel: "International / IPL",
    bio: "Elite batting coach known for mental conditioning and power-hitting techniques. Trained multiple IPL players.",
    experience: 12,
    isAvailable: true,
    certifications: ["BCCI Level 3", "NSCA Certified"],
    totalSessions: 980,
  },
  {
    id: "c3",
    name: "Jasprit Patel",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jasprit",
    rating: 4.7,
    reviewCount: 145,
    specialty: ["Bowling", "Fitness"],
    location: "Ahmedabad",
    country: "India",
    tier: 2,
    playingLevel: "Certified / Club Level",
    bio: "Fast bowling specialist who played Ranji Trophy for 8 seasons. Expert in swing and seam bowling techniques.",
    experience: 10,
    isAvailable: false,
    certifications: ["BCCI Level 2"],
    totalSessions: 654,
  },
  {
    id: "c4",
    name: "Steve Mitchell",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Steve",
    rating: 4.9,
    reviewCount: 267,
    specialty: ["Batting", "Wicket Keeping"],
    location: "Sydney",
    country: "Australia",
    tier: 3,
    playingLevel: "State / Sheffield Shield",
    bio: "Former Sheffield Shield player and CA Level 3 coach. Renowned for technical excellence and wicket-keeping coaching.",
    experience: 18,
    isAvailable: true,
    certifications: ["CA Level 3", "AIS Graduate"],
    totalSessions: 1560,
  },
  {
    id: "c5",
    name: "Brett Thompson",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Brett",
    rating: 4.8,
    reviewCount: 189,
    specialty: ["Bowling", "Fielding"],
    location: "Melbourne",
    country: "Australia",
    tier: 3,
    playingLevel: "State / Sheffield Shield",
    bio: "Specialist pace bowling coach. Helps bowlers develop match-winning deliveries and smart bowling strategies.",
    experience: 14,
    isAvailable: true,
    certifications: ["CA Level 3", "High Performance Coach"],
    totalSessions: 890,
  },
  {
    id: "c6",
    name: "Michael Clarke",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Michael",
    rating: 4.6,
    reviewCount: 134,
    specialty: ["All-round", "Fielding"],
    location: "Brisbane",
    country: "Australia",
    tier: 2,
    playingLevel: "Certified / Club Level",
    bio: "All-rounder coach focusing on fielding excellence, captain leadership, and match awareness for club and academy players.",
    experience: 11,
    isAvailable: true,
    certifications: ["CA Level 2"],
    totalSessions: 567,
  },
  {
    id: "c7",
    name: "Priya Kumari",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya",
    rating: 4.8,
    reviewCount: 88,
    specialty: ["Batting", "Fielding"],
    location: "Delhi",
    country: "India",
    tier: 2,
    playingLevel: "Certified / Under-23",
    bio: "Women's cricket specialist and former India Under-23 player. Expert in developing young talent and confidence-building.",
    experience: 8,
    isAvailable: true,
    certifications: ["BCCI Level 2", "Sports Psychology Cert."],
    totalSessions: 430,
  },
  {
    id: "c8",
    name: "Sarah Williams",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
    rating: 4.7,
    reviewCount: 112,
    specialty: ["Batting", "Wicket Keeping"],
    location: "Perth",
    country: "Australia",
    tier: 2,
    playingLevel: "Certified / WNCL",
    bio: "Women's cricket coach and former WNCL player. Focuses on technique refinement and mental toughness.",
    experience: 9,
    isAvailable: true,
    certifications: ["CA Level 2", "Strength & Conditioning"],
    totalSessions: 345,
  },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user: authUser } = useAuth();
  const [coaches] = useState<Coach[]>(MOCK_COACHES);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [favoriteCoachIds, setFavoriteCoachIds] = useState<string[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<Country | "All">("All");

  const user: User = authUser
    ? {
        id: authUser.id,
        name: authUser.name,
        email: authUser.email,
        avatar: authUser.avatar,
        country: authUser.country,
        totalSessions: sessions.filter((s) => s.status === "completed").length,
        memberSince: authUser.memberSince,
      }
    : {
        id: "guest",
        name: "Guest",
        email: "",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Guest",
        country: "Australia",
        totalSessions: 0,
        memberSince: "2024",
      };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const storedSessions = await AsyncStorage.getItem("sessions_v2");
      const storedFavorites = await AsyncStorage.getItem("favorites");

      if (storedSessions) {
        setSessions(JSON.parse(storedSessions));
      } else {
        const defaultSessions: Session[] = [
          {
            id: "s1",
            coachId: "c4",
            coachName: "Steve Mitchell",
            coachAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Steve",
            coachTier: 3,
            date: "2026-03-28",
            time: "09:00 AM",
            duration: 2,
            specialty: "Batting",
            location: "Sydney Cricket Ground, Net 3",
            status: "upcoming",
            basePrice: 130,
            addOnsTotal: 20,
            surgeMultiplier: 1.1,
            commission: 58,
            totalPrice: 306,
            addOnIds: ["video"],
            notes: "Focus on pull shots and cut shots",
          },
          {
            id: "s2",
            coachId: "c5",
            coachName: "Brett Thompson",
            coachAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Brett",
            coachTier: 3,
            date: "2026-03-15",
            time: "11:00 AM",
            duration: 1,
            specialty: "Bowling",
            location: "Melbourne Cricket Club",
            status: "completed",
            basePrice: 130,
            addOnsTotal: 0,
            surgeMultiplier: 1,
            commission: 26,
            totalPrice: 130,
            addOnIds: [],
          },
        ];
        setSessions(defaultSessions);
        await AsyncStorage.setItem("sessions_v2", JSON.stringify(defaultSessions));
      }

      if (storedFavorites) setFavoriteCoachIds(JSON.parse(storedFavorites));
    } catch (e) {
      console.warn("Error loading data:", e);
    }
  };

  const bookSession = async (session: Omit<Session, "id">) => {
    const newSession: Session = { ...session, id: `s_${Date.now()}` };
    const updated = [newSession, ...sessions];
    setSessions(updated);
    await AsyncStorage.setItem("sessions_v2", JSON.stringify(updated));
  };

  const cancelSession = async (sessionId: string) => {
    const updated = sessions.map((s) =>
      s.id === sessionId ? { ...s, status: "cancelled" as SessionStatus } : s
    );
    setSessions(updated);
    await AsyncStorage.setItem("sessions_v2", JSON.stringify(updated));
  };

  const toggleFavorite = async (coachId: string) => {
    const updated = favoriteCoachIds.includes(coachId)
      ? favoriteCoachIds.filter((id) => id !== coachId)
      : [...favoriteCoachIds, coachId];
    setFavoriteCoachIds(updated);
    await AsyncStorage.setItem("favorites", JSON.stringify(updated));
  };

  const isFavorite = (coachId: string) => favoriteCoachIds.includes(coachId);

  const instantBook = (country: Country): Coach | null => {
    const available = coaches.filter(
      (c) => c.country === country && c.isAvailable
    );
    if (available.length === 0) return null;
    return available.sort((a, b) => {
      if (b.tier !== a.tier) return b.tier - a.tier;
      return b.rating - a.rating;
    })[0];
  };

  return (
    <AppContext.Provider
      value={{
        user,
        coaches,
        sessions,
        favoriteCoachIds,
        selectedCountry,
        setSelectedCountry,
        bookSession,
        cancelSession,
        toggleFavorite,
        isFavorite,
        instantBook,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
