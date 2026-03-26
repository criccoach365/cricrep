import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import type { Country } from "@/contexts/AppContext";

export type UserRole = "student" | "coach";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  country: Country;
  city: string;
  dateOfBirth: string;
  gender: string;
  bio: string;
  memberSince: string;
  preferredLocation: string;
  notificationsEnabled: boolean;
  language: string;
  role: UserRole;
  coachId?: string;
};

type StoredUser = UserProfile & { password: string };

type AuthContextType = {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: UserProfile | null;
  signUp: (data: SignUpData) => Promise<{ success: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
};

export type SignUpData = {
  name: string;
  email: string;
  password: string;
  phone: string;
  country: Country;
  city: string;
  role: UserRole;
};

const AuthContext = createContext<AuthContextType | null>(null);

const KEYS = {
  session: "auth_session",
  users: "auth_users",
};

function generateAvatar(name: string) {
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    seedAndLoad();
  }, []);

  const seedAndLoad = async () => {
    try {
      const existingUsers = await getStoredUsers();
      const existingIds = new Set(existingUsers.map((u) => u.id));
      const seedUsers: StoredUser[] = [
        {
          id: "u1",
          name: "Raj Sharma",
          email: "raj@example.com",
          phone: "+91 98765 43210",
          password: "demo123",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Raj",
          country: "India",
          city: "Mumbai",
          dateOfBirth: "1998-06-15",
          gender: "Male",
          bio: "Cricket enthusiast looking to improve batting technique and match fitness.",
          memberSince: "Mar 2024",
          preferredLocation: "Wankhede Stadium",
          notificationsEnabled: true,
          language: "English",
          role: "student",
        },
        {
          id: "seed_priya",
          name: "Priya Nair",
          email: "priya@example.com",
          phone: "+91 90011 22334",
          password: "test1234",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya",
          country: "India",
          city: "Bengaluru",
          dateOfBirth: "2001-03-22",
          gender: "Female",
          bio: "Passionate about women's cricket. Looking to sharpen my bowling and fielding skills.",
          memberSince: "Jan 2025",
          preferredLocation: "M. Chinnaswamy Stadium",
          notificationsEnabled: true,
          language: "English",
          role: "student",
        },
        {
          id: "seed_arjun",
          name: "Arjun Mehta",
          email: "arjun@example.com",
          phone: "+91 91234 56789",
          password: "test1234",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun",
          country: "India",
          city: "Delhi",
          dateOfBirth: "1995-11-08",
          gender: "Male",
          bio: "Former district-level player, now coaching youth teams. Looking to upskill with certified coaches.",
          memberSince: "Jun 2024",
          preferredLocation: "Feroz Shah Kotla",
          notificationsEnabled: false,
          language: "English",
          role: "student",
        },
        {
          id: "seed_kavitha",
          name: "Kavitha Reddy",
          email: "kavitha@example.com",
          phone: "+91 98880 11223",
          password: "test1234",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Kavitha",
          country: "India",
          city: "Hyderabad",
          dateOfBirth: "1992-07-14",
          gender: "Female",
          bio: "Corporate professional who loves weekend cricket. Want to learn proper technique from scratch.",
          memberSince: "Nov 2024",
          preferredLocation: "Rajiv Gandhi International Cricket Stadium",
          notificationsEnabled: true,
          language: "English",
          role: "student",
        },
        {
          id: "seed_coach_vikram",
          name: "Vikram Patel",
          email: "vikram@example.com",
          phone: "+91 77001 99887",
          password: "test1234",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Vikram",
          country: "India",
          city: "Ahmedabad",
          dateOfBirth: "1987-05-30",
          gender: "Male",
          bio: "Ex-Ranji Trophy player with 10+ years of coaching experience. Specialised in batting and leadership.",
          memberSince: "Feb 2024",
          preferredLocation: "Narendra Modi Stadium",
          notificationsEnabled: true,
          language: "English",
          role: "coach",
          coachId: "c1",
        },
      ];
      const toAdd = seedUsers.filter((u) => !existingIds.has(u.id));
      if (toAdd.length > 0) {
        await saveStoredUsers([...existingUsers, ...toAdd]);
      }
      const sessionJson = await AsyncStorage.getItem(KEYS.session);
      if (sessionJson) {
        const profile: UserProfile = JSON.parse(sessionJson);
        setUser(profile);
      }
    } catch (e) {
      console.warn("Error loading auth session:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const getStoredUsers = async (): Promise<StoredUser[]> => {
    const json = await AsyncStorage.getItem(KEYS.users);
    return json ? JSON.parse(json) : [];
  };

  const saveStoredUsers = async (users: StoredUser[]) => {
    await AsyncStorage.setItem(KEYS.users, JSON.stringify(users));
  };

  const signUp = async (data: SignUpData): Promise<{ success: boolean; error?: string }> => {
    try {
      const existing = await getStoredUsers();
      if (existing.find((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
        return { success: false, error: "An account with this email already exists." };
      }
      if (data.password.length < 6) {
        return { success: false, error: "Password must be at least 6 characters." };
      }
      const now = new Date();
      const newUser: StoredUser = {
        id: `u_${Date.now()}`,
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        avatar: generateAvatar(data.name),
        country: data.country,
        city: data.city,
        dateOfBirth: "",
        gender: "",
        bio: "",
        memberSince: now.toLocaleString("default", { month: "short", year: "numeric" }),
        preferredLocation: data.city,
        notificationsEnabled: true,
        language: "English",
        role: data.role,
      };
      await saveStoredUsers([...existing, newUser]);
      const { password: _, ...profile } = newUser;
      setUser(profile);
      await AsyncStorage.setItem(KEYS.session, JSON.stringify(profile));
      return { success: true };
    } catch {
      return { success: false, error: "Something went wrong. Please try again." };
    }
  };

  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const users = await getStoredUsers();
      const found = users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );
      if (!found) {
        return { success: false, error: "Invalid email or password." };
      }
      const { password: _, ...profile } = found;
      setUser(profile);
      await AsyncStorage.setItem(KEYS.session, JSON.stringify(profile));
      return { success: true };
    } catch {
      return { success: false, error: "Something went wrong. Please try again." };
    }
  };

  const signOut = async () => {
    setUser(null);
    await AsyncStorage.removeItem(KEYS.session);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    if (updates.name && updates.name !== user.name) {
      updated.avatar = generateAvatar(updates.name);
    }
    setUser(updated);
    await AsyncStorage.setItem(KEYS.session, JSON.stringify(updated));
    const users = await getStoredUsers();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx >= 0) {
      users[idx] = { ...users[idx], ...updates };
      if (updates.name) users[idx].avatar = updated.avatar;
      await saveStoredUsers(users);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!user,
        isLoading,
        user,
        signUp,
        signIn,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
