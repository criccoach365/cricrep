import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export const ALL_TIME_SLOTS = [
  "06:00 AM", "07:00 AM", "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM",
  "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM",
  "06:00 PM", "07:00 PM",
];

export const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export type Day = typeof DAY_NAMES[number];

export type DaySchedule = {
  isAvailable: boolean;
  slots: string[];
};

export type WeeklySchedule = Record<Day, DaySchedule>;

type AvailabilityMap = Record<string, WeeklySchedule>;

const DEFAULT_SCHEDULE: WeeklySchedule = {
  Mon: { isAvailable: true,  slots: ["09:00 AM","10:00 AM","11:00 AM","12:00 PM","04:00 PM","05:00 PM","06:00 PM"] },
  Tue: { isAvailable: true,  slots: ["09:00 AM","10:00 AM","11:00 AM","12:00 PM","04:00 PM","05:00 PM","06:00 PM"] },
  Wed: { isAvailable: true,  slots: ["06:00 AM","07:00 AM","08:00 AM","09:00 AM","10:00 AM","11:00 AM"] },
  Thu: { isAvailable: true,  slots: ["09:00 AM","10:00 AM","11:00 AM","12:00 PM","04:00 PM","05:00 PM"] },
  Fri: { isAvailable: true,  slots: ["09:00 AM","10:00 AM","11:00 AM","04:00 PM","05:00 PM","06:00 PM","07:00 PM"] },
  Sat: { isAvailable: true,  slots: ["06:00 AM","07:00 AM","08:00 AM","09:00 AM","10:00 AM","11:00 AM"] },
  Sun: { isAvailable: false, slots: [] },
};

type AvailabilityContextType = {
  getSchedule: (coachId: string) => WeeklySchedule;
  saveSchedule: (coachId: string, schedule: WeeklySchedule) => Promise<void>;
  getSlotsForDate: (coachId: string, date: Date) => string[];
  isDateAvailable: (coachId: string, date: Date) => boolean;
};

const AvailabilityContext = createContext<AvailabilityContextType | null>(null);

const STORAGE_KEY = "coach_availability_v1";

function getDayKey(date: Date): Day {
  const map: Record<number, Day> = {
    0: "Sun", 1: "Mon", 2: "Tue", 3: "Wed", 4: "Thu", 5: "Fri", 6: "Sat",
  };
  return map[date.getDay()];
}

export function AvailabilityProvider({ children }: { children: React.ReactNode }) {
  const [availMap, setAvailMap] = useState<AvailabilityMap>({});

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => { if (stored) setAvailMap(JSON.parse(stored)); })
      .catch(() => {});
  }, []);

  const getSchedule = (coachId: string): WeeklySchedule =>
    availMap[coachId] ?? DEFAULT_SCHEDULE;

  const saveSchedule = async (coachId: string, schedule: WeeklySchedule) => {
    const updated = { ...availMap, [coachId]: schedule };
    setAvailMap(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const getSlotsForDate = (coachId: string, date: Date): string[] => {
    const schedule = getSchedule(coachId);
    const day = getDayKey(date);
    const ds = schedule[day];
    return ds.isAvailable ? ds.slots : [];
  };

  const isDateAvailable = (coachId: string, date: Date): boolean => {
    const schedule = getSchedule(coachId);
    return schedule[getDayKey(date)].isAvailable;
  };

  return (
    <AvailabilityContext.Provider value={{ getSchedule, saveSchedule, getSlotsForDate, isDateAvailable }}>
      {children}
    </AvailabilityContext.Provider>
  );
}

export function useAvailability() {
  const ctx = useContext(AvailabilityContext);
  if (!ctx) throw new Error("useAvailability must be used within AvailabilityProvider");
  return ctx;
}
