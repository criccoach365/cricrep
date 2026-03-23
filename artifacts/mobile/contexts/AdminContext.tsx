import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export type AdminRole = "super_admin" | "admin" | "employee";

export type PaymentStatus = "paid" | "refunded" | "failed";
export type PaymentMethod = "UPI" | "Card" | "Net Banking" | "Wallet";
export type PayoutStatus = "pending" | "processed";
export type TicketCategory = "booking" | "payment" | "coach_complaint" | "general";
export type TicketStatus = "open" | "in_progress" | "waiting_user" | "resolved" | "closed";
export type TicketPriority = "low" | "medium" | "high";

export type Transaction = {
  id: string;
  bookingId: string;
  userId: string;
  userName: string;
  coachId: string;
  coachName: string;
  coachTier: number;
  country: "India" | "Australia";
  totalAmount: number;
  platformFee: number;
  coachPayout: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  timestamp: string;
  specialty: string;
};

export type Payout = {
  id: string;
  coachId: string;
  coachName: string;
  country: "India" | "Australia";
  totalEarnings: number;
  platformCommission: number;
  netPayout: number;
  payoutStatus: PayoutStatus;
  payoutDate: string;
  period: string;
  sessionsCount: number;
};

export type PlatformUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: "India" | "Australia";
  city: string;
  signupDate: string;
  lastActive: string;
  totalSessions: number;
  totalSpent: number;
  paymentMethods: PaymentMethod[];
  flags: {
    frequentCancellations: boolean;
    disputesRaised: number;
  };
  bookingHistory: {
    sessionId: string;
    coachName: string;
    date: string;
    specialty: string;
    status: string;
    amount: number;
  }[];
  paymentHistory: {
    txId: string;
    date: string;
    amount: number;
    method: PaymentMethod;
    status: PaymentStatus;
    coach: string;
  }[];
};

export type TicketMessage = {
  from: "user" | "admin";
  text: string;
  timestamp: string;
  authorName: string;
};

export type SupportTicket = {
  id: string;
  userId: string;
  userName: string;
  category: TicketCategory;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  messages: TicketMessage[];
};

export const RBAC_PERMISSIONS: Record<AdminRole, {
  viewFinance: boolean;
  viewPayouts: boolean;
  approveCoaches: boolean;
  manageUsers: boolean;
  viewSupport: boolean;
  createAdmins: boolean;
  changeCoachTier: boolean;
  suspendCoach: boolean;
}> = {
  super_admin: {
    viewFinance: true,
    viewPayouts: true,
    approveCoaches: true,
    manageUsers: true,
    viewSupport: true,
    createAdmins: true,
    changeCoachTier: true,
    suspendCoach: true,
  },
  admin: {
    viewFinance: true,
    viewPayouts: true,
    approveCoaches: true,
    manageUsers: true,
    viewSupport: true,
    createAdmins: false,
    changeCoachTier: true,
    suspendCoach: true,
  },
  employee: {
    viewFinance: false,
    viewPayouts: false,
    approveCoaches: false,
    manageUsers: true,
    viewSupport: true,
    createAdmins: false,
    changeCoachTier: false,
    suspendCoach: false,
  },
};

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: "t1", bookingId: "b1001", userId: "u1", userName: "Arjun Mehta", coachId: "c2", coachName: "Virat Sharma", coachTier: 4, country: "India", totalAmount: 9600, platformFee: 1920, coachPayout: 7680, paymentStatus: "paid", paymentMethod: "UPI", timestamp: "2026-03-22T09:15:00", specialty: "Batting" },
  { id: "t2", bookingId: "b1002", userId: "u2", userName: "Priya Nair", coachId: "c1", coachName: "Rahul Dravid Jr.", coachTier: 3, country: "India", totalAmount: 3600, platformFee: 720, coachPayout: 2880, paymentStatus: "paid", paymentMethod: "Card", timestamp: "2026-03-22T11:30:00", specialty: "All-round" },
  { id: "t3", bookingId: "b1003", userId: "u3", userName: "Jake Turner", coachId: "c4", coachName: "Steve Mitchell", coachTier: 3, country: "Australia", totalAmount: 390, platformFee: 78, coachPayout: 312, paymentStatus: "paid", paymentMethod: "Card", timestamp: "2026-03-22T14:00:00", specialty: "Batting" },
  { id: "t4", bookingId: "b1004", userId: "u4", userName: "Sunita Rao", coachId: "c7", coachName: "Priya Kumari", coachTier: 2, country: "India", totalAmount: 1800, platformFee: 360, coachPayout: 1440, paymentStatus: "paid", paymentMethod: "Net Banking", timestamp: "2026-03-21T10:00:00", specialty: "Fielding" },
  { id: "t5", bookingId: "b1005", userId: "u5", userName: "Liam Chen", coachId: "c5", coachName: "Brett Thompson", coachTier: 3, country: "Australia", totalAmount: 340, platformFee: 68, coachPayout: 272, paymentStatus: "refunded", paymentMethod: "Card", timestamp: "2026-03-21T16:00:00", specialty: "Bowling" },
  { id: "t6", bookingId: "b1006", userId: "u1", userName: "Arjun Mehta", coachId: "c3", coachName: "Jasprit Patel", coachTier: 2, country: "India", totalAmount: 1500, platformFee: 300, coachPayout: 1200, paymentStatus: "paid", paymentMethod: "UPI", timestamp: "2026-03-20T09:00:00", specialty: "Bowling" },
  { id: "t7", bookingId: "b1007", userId: "u6", userName: "Emily Watson", coachId: "c8", coachName: "Sarah Williams", coachTier: 2, country: "Australia", totalAmount: 300, platformFee: 60, coachPayout: 240, paymentStatus: "paid", paymentMethod: "Wallet", timestamp: "2026-03-20T11:00:00", specialty: "Wicket Keeping" },
  { id: "t8", bookingId: "b1008", userId: "u2", userName: "Priya Nair", coachId: "c2", coachName: "Virat Sharma", coachTier: 4, country: "India", totalAmount: 8000, platformFee: 1600, coachPayout: 6400, paymentStatus: "paid", paymentMethod: "Card", timestamp: "2026-03-19T14:00:00", specialty: "Fitness" },
  { id: "t9", bookingId: "b1009", userId: "u3", userName: "Jake Turner", coachId: "c6", coachName: "Michael Clarke", coachTier: 2, country: "Australia", totalAmount: 180, platformFee: 36, coachPayout: 144, paymentStatus: "failed", paymentMethod: "Card", timestamp: "2026-03-19T09:30:00", specialty: "Fielding" },
  { id: "t10", bookingId: "b1010", userId: "u7", userName: "Rahul Singh", coachId: "c1", coachName: "Rahul Dravid Jr.", coachTier: 3, country: "India", totalAmount: 3200, platformFee: 640, coachPayout: 2560, paymentStatus: "paid", paymentMethod: "UPI", timestamp: "2026-03-18T08:00:00", specialty: "Batting" },
  { id: "t11", bookingId: "b1011", userId: "u4", userName: "Sunita Rao", coachId: "c2", coachName: "Virat Sharma", coachTier: 4, country: "India", totalAmount: 9600, platformFee: 1920, coachPayout: 7680, paymentStatus: "paid", paymentMethod: "Net Banking", timestamp: "2026-03-17T10:00:00", specialty: "Batting" },
  { id: "t12", bookingId: "b1012", userId: "u5", userName: "Liam Chen", coachId: "c4", coachName: "Steve Mitchell", coachTier: 3, country: "Australia", totalAmount: 420, platformFee: 84, coachPayout: 336, paymentStatus: "paid", paymentMethod: "Card", timestamp: "2026-03-16T15:00:00", specialty: "Wicket Keeping" },
  { id: "t13", bookingId: "b1013", userId: "u6", userName: "Emily Watson", coachId: "c5", coachName: "Brett Thompson", coachTier: 3, country: "Australia", totalAmount: 390, platformFee: 78, coachPayout: 312, paymentStatus: "paid", paymentMethod: "Card", timestamp: "2026-03-15T09:00:00", specialty: "Bowling" },
  { id: "t14", bookingId: "b1014", userId: "u7", userName: "Rahul Singh", coachId: "c3", coachName: "Jasprit Patel", coachTier: 2, country: "India", totalAmount: 1600, platformFee: 320, coachPayout: 1280, paymentStatus: "paid", paymentMethod: "UPI", timestamp: "2026-03-14T11:00:00", specialty: "Bowling" },
  { id: "t15", bookingId: "b1015", userId: "u8", userName: "Meera Patel", coachId: "c7", coachName: "Priya Kumari", coachTier: 2, country: "India", totalAmount: 1500, platformFee: 300, coachPayout: 1200, paymentStatus: "paid", paymentMethod: "UPI", timestamp: "2026-03-13T14:00:00", specialty: "Batting" },
  { id: "t16", bookingId: "b1016", userId: "u3", userName: "Jake Turner", coachId: "c4", coachName: "Steve Mitchell", coachTier: 3, country: "Australia", totalAmount: 520, platformFee: 104, coachPayout: 416, paymentStatus: "paid", paymentMethod: "Wallet", timestamp: "2026-03-12T10:00:00", specialty: "Batting" },
  { id: "t17", bookingId: "b1017", userId: "u1", userName: "Arjun Mehta", coachId: "c1", coachName: "Rahul Dravid Jr.", coachTier: 3, country: "India", totalAmount: 3000, platformFee: 600, coachPayout: 2400, paymentStatus: "paid", paymentMethod: "Card", timestamp: "2026-03-11T09:00:00", specialty: "All-round" },
  { id: "t18", bookingId: "b1018", userId: "u8", userName: "Meera Patel", coachId: "c8", coachName: "Sarah Williams", coachTier: 2, country: "Australia", totalAmount: 290, platformFee: 58, coachPayout: 232, paymentStatus: "paid", paymentMethod: "Card", timestamp: "2026-03-10T16:00:00", specialty: "Wicket Keeping" },
  { id: "t19", bookingId: "b1019", userId: "u2", userName: "Priya Nair", coachId: "c1", coachName: "Rahul Dravid Jr.", coachTier: 3, country: "India", totalAmount: 3600, platformFee: 720, coachPayout: 2880, paymentStatus: "refunded", paymentMethod: "Net Banking", timestamp: "2026-03-09T11:00:00", specialty: "Batting" },
  { id: "t20", bookingId: "b1020", userId: "u5", userName: "Liam Chen", coachId: "c6", coachName: "Michael Clarke", coachTier: 2, country: "Australia", totalAmount: 200, platformFee: 40, coachPayout: 160, paymentStatus: "paid", paymentMethod: "Card", timestamp: "2026-03-08T14:00:00", specialty: "All-round" },
  { id: "t21", bookingId: "b1021", userId: "u7", userName: "Rahul Singh", coachId: "c2", coachName: "Virat Sharma", coachTier: 4, country: "India", totalAmount: 8000, platformFee: 1600, coachPayout: 6400, paymentStatus: "paid", paymentMethod: "UPI", timestamp: "2026-03-07T09:00:00", specialty: "Batting" },
  { id: "t22", bookingId: "b1022", userId: "u6", userName: "Emily Watson", coachId: "c4", coachName: "Steve Mitchell", coachTier: 3, country: "Australia", totalAmount: 450, platformFee: 90, coachPayout: 360, paymentStatus: "paid", paymentMethod: "Card", timestamp: "2026-03-06T10:00:00", specialty: "Batting" },
  { id: "t23", bookingId: "b1023", userId: "u1", userName: "Arjun Mehta", coachId: "c2", coachName: "Virat Sharma", coachTier: 4, country: "India", totalAmount: 9600, platformFee: 1920, coachPayout: 7680, paymentStatus: "paid", paymentMethod: "UPI", timestamp: "2026-02-28T09:00:00", specialty: "Fitness" },
  { id: "t24", bookingId: "b1024", userId: "u4", userName: "Sunita Rao", coachId: "c3", coachName: "Jasprit Patel", coachTier: 2, country: "India", totalAmount: 1500, platformFee: 300, coachPayout: 1200, paymentStatus: "paid", paymentMethod: "Net Banking", timestamp: "2026-02-27T11:00:00", specialty: "Bowling" },
  { id: "t25", bookingId: "b1025", userId: "u3", userName: "Jake Turner", coachId: "c5", coachName: "Brett Thompson", coachTier: 3, country: "Australia", totalAmount: 380, platformFee: 76, coachPayout: 304, paymentStatus: "paid", paymentMethod: "Card", timestamp: "2026-02-26T14:00:00", specialty: "Bowling" },
];

const MOCK_PAYOUTS: Payout[] = [
  { id: "p1", coachId: "c2", coachName: "Virat Sharma", country: "India", totalEarnings: 31680, platformCommission: 7920, netPayout: 25360, payoutStatus: "pending", payoutDate: "2026-03-31", period: "March 2026", sessionsCount: 4 },
  { id: "p2", coachId: "c1", coachName: "Rahul Dravid Jr.", country: "India", totalEarnings: 11240, platformCommission: 2680, netPayout: 8320, payoutStatus: "pending", payoutDate: "2026-03-31", period: "March 2026", sessionsCount: 3 },
  { id: "p3", coachId: "c4", coachName: "Steve Mitchell", country: "Australia", totalEarnings: 1478, platformCommission: 344, netPayout: 1064, payoutStatus: "pending", payoutDate: "2026-03-31", period: "March 2026", sessionsCount: 4 },
  { id: "p4", coachId: "c7", coachName: "Priya Kumari", country: "India", totalEarnings: 3300, platformCommission: 660, netPayout: 2640, payoutStatus: "pending", payoutDate: "2026-03-31", period: "March 2026", sessionsCount: 2 },
  { id: "p5", coachId: "c5", coachName: "Brett Thompson", country: "Australia", totalEarnings: 584, platformCommission: 146, netPayout: 576, payoutStatus: "pending", payoutDate: "2026-03-31", period: "March 2026", sessionsCount: 2 },
  { id: "p6", coachId: "c3", coachName: "Jasprit Patel", country: "India", totalEarnings: 3100, platformCommission: 620, netPayout: 2480, payoutStatus: "pending", payoutDate: "2026-03-31", period: "March 2026", sessionsCount: 2 },
  { id: "p7", coachId: "c8", coachName: "Sarah Williams", country: "Australia", totalEarnings: 472, platformCommission: 118, netPayout: 472, payoutStatus: "pending", payoutDate: "2026-03-31", period: "March 2026", sessionsCount: 2 },
  { id: "p8", coachId: "c6", coachName: "Michael Clarke", country: "Australia", totalEarnings: 304, platformCommission: 76, netPayout: 304, payoutStatus: "pending", payoutDate: "2026-03-31", period: "March 2026", sessionsCount: 1 },
  { id: "p9", coachId: "c2", coachName: "Virat Sharma", country: "India", totalEarnings: 22480, platformCommission: 5600, netPayout: 20080, payoutStatus: "processed", payoutDate: "2026-02-29", period: "February 2026", sessionsCount: 3 },
  { id: "p10", coachId: "c1", coachName: "Rahul Dravid Jr.", country: "India", totalEarnings: 8280, platformCommission: 2160, netPayout: 5280, payoutStatus: "processed", payoutDate: "2026-02-29", period: "February 2026", sessionsCount: 2 },
  { id: "p11", coachId: "c4", coachName: "Steve Mitchell", country: "Australia", totalEarnings: 776, platformCommission: 180, netPayout: 416, payoutStatus: "processed", payoutDate: "2026-02-29", period: "February 2026", sessionsCount: 2 },
  { id: "p12", coachId: "c5", coachName: "Brett Thompson", country: "Australia", totalEarnings: 304, platformCommission: 76, netPayout: 304, payoutStatus: "processed", payoutDate: "2026-02-29", period: "February 2026", sessionsCount: 1 },
];

const MOCK_PLATFORM_USERS: PlatformUser[] = [
  {
    id: "u1", name: "Arjun Mehta", email: "arjun.mehta@gmail.com", phone: "+91 98765 43210",
    country: "India", city: "Mumbai", signupDate: "2025-09-15", lastActive: "2026-03-22",
    totalSessions: 6, totalSpent: 23700, paymentMethods: ["UPI", "Card"],
    flags: { frequentCancellations: false, disputesRaised: 0 },
    bookingHistory: [
      { sessionId: "b1001", coachName: "Virat Sharma", date: "2026-03-22", specialty: "Batting", status: "completed", amount: 9600 },
      { sessionId: "b1006", coachName: "Jasprit Patel", date: "2026-03-20", specialty: "Bowling", status: "completed", amount: 1500 },
      { sessionId: "b1017", coachName: "Rahul Dravid Jr.", date: "2026-03-11", specialty: "All-round", status: "completed", amount: 3000 },
      { sessionId: "b1023", coachName: "Virat Sharma", date: "2026-02-28", specialty: "Fitness", status: "completed", amount: 9600 },
    ],
    paymentHistory: [
      { txId: "t1", date: "2026-03-22", amount: 9600, method: "UPI", status: "paid", coach: "Virat Sharma" },
      { txId: "t6", date: "2026-03-20", amount: 1500, method: "UPI", status: "paid", coach: "Jasprit Patel" },
      { txId: "t17", date: "2026-03-11", amount: 3000, method: "Card", status: "paid", coach: "Rahul Dravid Jr." },
      { txId: "t23", date: "2026-02-28", amount: 9600, method: "UPI", status: "paid", coach: "Virat Sharma" },
    ],
  },
  {
    id: "u2", name: "Priya Nair", email: "priya.nair@email.com", phone: "+91 77665 54433",
    country: "India", city: "Bangalore", signupDate: "2025-11-02", lastActive: "2026-03-19",
    totalSessions: 3, totalSpent: 15200, paymentMethods: ["Card", "Net Banking"],
    flags: { frequentCancellations: true, disputesRaised: 1 },
    bookingHistory: [
      { sessionId: "b1002", coachName: "Rahul Dravid Jr.", date: "2026-03-22", specialty: "All-round", status: "completed", amount: 3600 },
      { sessionId: "b1008", coachName: "Virat Sharma", date: "2026-03-19", specialty: "Fitness", status: "completed", amount: 8000 },
      { sessionId: "b1019", coachName: "Rahul Dravid Jr.", date: "2026-03-09", specialty: "Batting", status: "cancelled", amount: 3600 },
    ],
    paymentHistory: [
      { txId: "t2", date: "2026-03-22", amount: 3600, method: "Card", status: "paid", coach: "Rahul Dravid Jr." },
      { txId: "t8", date: "2026-03-19", amount: 8000, method: "Card", status: "paid", coach: "Virat Sharma" },
      { txId: "t19", date: "2026-03-09", amount: 3600, method: "Net Banking", status: "refunded", coach: "Rahul Dravid Jr." },
    ],
  },
  {
    id: "u3", name: "Jake Turner", email: "jake.turner@outlook.com", phone: "+61 412 345 678",
    country: "Australia", city: "Sydney", signupDate: "2025-08-20", lastActive: "2026-03-22",
    totalSessions: 4, totalSpent: 1490, paymentMethods: ["Card", "Wallet"],
    flags: { frequentCancellations: false, disputesRaised: 0 },
    bookingHistory: [
      { sessionId: "b1003", coachName: "Steve Mitchell", date: "2026-03-22", specialty: "Batting", status: "completed", amount: 390 },
      { sessionId: "b1009", coachName: "Michael Clarke", date: "2026-03-19", specialty: "Fielding", status: "failed", amount: 180 },
      { sessionId: "b1016", coachName: "Steve Mitchell", date: "2026-03-12", specialty: "Batting", status: "completed", amount: 520 },
      { sessionId: "b1025", coachName: "Brett Thompson", date: "2026-02-26", specialty: "Bowling", status: "completed", amount: 380 },
    ],
    paymentHistory: [
      { txId: "t3", date: "2026-03-22", amount: 390, method: "Card", status: "paid", coach: "Steve Mitchell" },
      { txId: "t9", date: "2026-03-19", amount: 180, method: "Card", status: "failed", coach: "Michael Clarke" },
      { txId: "t16", date: "2026-03-12", amount: 520, method: "Wallet", status: "paid", coach: "Steve Mitchell" },
    ],
  },
  {
    id: "u4", name: "Sunita Rao", email: "sunita.rao@gmail.com", phone: "+91 98123 45678",
    country: "India", city: "Hyderabad", signupDate: "2026-01-10", lastActive: "2026-03-17",
    totalSessions: 2, totalSpent: 11100, paymentMethods: ["Net Banking", "UPI"],
    flags: { frequentCancellations: false, disputesRaised: 0 },
    bookingHistory: [
      { sessionId: "b1004", coachName: "Priya Kumari", date: "2026-03-21", specialty: "Fielding", status: "completed", amount: 1800 },
      { sessionId: "b1011", coachName: "Virat Sharma", date: "2026-03-17", specialty: "Batting", status: "completed", amount: 9600 },
    ],
    paymentHistory: [
      { txId: "t4", date: "2026-03-21", amount: 1800, method: "Net Banking", status: "paid", coach: "Priya Kumari" },
      { txId: "t11", date: "2026-03-17", amount: 9600, method: "Net Banking", status: "paid", coach: "Virat Sharma" },
    ],
  },
  {
    id: "u5", name: "Liam Chen", email: "liam.chen@gmail.com", phone: "+61 423 987 654",
    country: "Australia", city: "Melbourne", signupDate: "2025-10-05", lastActive: "2026-03-21",
    totalSessions: 3, totalSpent: 920, paymentMethods: ["Card"],
    flags: { frequentCancellations: true, disputesRaised: 2 },
    bookingHistory: [
      { sessionId: "b1005", coachName: "Brett Thompson", date: "2026-03-21", specialty: "Bowling", status: "cancelled", amount: 340 },
      { sessionId: "b1012", coachName: "Steve Mitchell", date: "2026-03-16", specialty: "Wicket Keeping", status: "completed", amount: 420 },
      { sessionId: "b1020", coachName: "Michael Clarke", date: "2026-03-08", specialty: "All-round", status: "completed", amount: 200 },
    ],
    paymentHistory: [
      { txId: "t5", date: "2026-03-21", amount: 340, method: "Card", status: "refunded", coach: "Brett Thompson" },
      { txId: "t12", date: "2026-03-16", amount: 420, method: "Card", status: "paid", coach: "Steve Mitchell" },
      { txId: "t20", date: "2026-03-08", amount: 200, method: "Card", status: "paid", coach: "Michael Clarke" },
    ],
  },
  {
    id: "u6", name: "Emily Watson", email: "emily.watson@icloud.com", phone: "+61 411 222 333",
    country: "Australia", city: "Brisbane", signupDate: "2025-07-18", lastActive: "2026-03-15",
    totalSessions: 3, totalSpent: 1040, paymentMethods: ["Card", "Wallet"],
    flags: { frequentCancellations: false, disputesRaised: 0 },
    bookingHistory: [
      { sessionId: "b1007", coachName: "Sarah Williams", date: "2026-03-20", specialty: "Wicket Keeping", status: "completed", amount: 300 },
      { sessionId: "b1013", coachName: "Brett Thompson", date: "2026-03-15", specialty: "Bowling", status: "completed", amount: 390 },
      { sessionId: "b1022", coachName: "Steve Mitchell", date: "2026-03-06", specialty: "Batting", status: "completed", amount: 450 },
    ],
    paymentHistory: [
      { txId: "t7", date: "2026-03-20", amount: 300, method: "Wallet", status: "paid", coach: "Sarah Williams" },
      { txId: "t13", date: "2026-03-15", amount: 390, method: "Card", status: "paid", coach: "Brett Thompson" },
      { txId: "t22", date: "2026-03-06", amount: 450, method: "Card", status: "paid", coach: "Steve Mitchell" },
    ],
  },
  {
    id: "u7", name: "Rahul Singh", email: "rahul.singh@yahoo.com", phone: "+91 91234 56789",
    country: "India", city: "Delhi", signupDate: "2025-06-01", lastActive: "2026-03-18",
    totalSessions: 3, totalSpent: 20800, paymentMethods: ["UPI"],
    flags: { frequentCancellations: false, disputesRaised: 0 },
    bookingHistory: [
      { sessionId: "b1010", coachName: "Rahul Dravid Jr.", date: "2026-03-18", specialty: "Batting", status: "completed", amount: 3200 },
      { sessionId: "b1014", coachName: "Jasprit Patel", date: "2026-03-14", specialty: "Bowling", status: "completed", amount: 1600 },
      { sessionId: "b1021", coachName: "Virat Sharma", date: "2026-03-07", specialty: "Batting", status: "completed", amount: 8000 },
    ],
    paymentHistory: [
      { txId: "t10", date: "2026-03-18", amount: 3200, method: "UPI", status: "paid", coach: "Rahul Dravid Jr." },
      { txId: "t14", date: "2026-03-14", amount: 1600, method: "UPI", status: "paid", coach: "Jasprit Patel" },
      { txId: "t21", date: "2026-03-07", amount: 8000, method: "UPI", status: "paid", coach: "Virat Sharma" },
    ],
  },
  {
    id: "u8", name: "Meera Patel", email: "meera.patel@gmail.com", phone: "+91 87654 32109",
    country: "India", city: "Pune", signupDate: "2026-02-01", lastActive: "2026-03-13",
    totalSessions: 2, totalSpent: 1790, paymentMethods: ["UPI", "Card"],
    flags: { frequentCancellations: false, disputesRaised: 0 },
    bookingHistory: [
      { sessionId: "b1015", coachName: "Priya Kumari", date: "2026-03-13", specialty: "Batting", status: "completed", amount: 1500 },
      { sessionId: "b1018", coachName: "Sarah Williams", date: "2026-03-10", specialty: "Wicket Keeping", status: "completed", amount: 290 },
    ],
    paymentHistory: [
      { txId: "t15", date: "2026-03-13", amount: 1500, method: "UPI", status: "paid", coach: "Priya Kumari" },
      { txId: "t18", date: "2026-03-10", amount: 290, method: "Card", status: "paid", coach: "Sarah Williams" },
    ],
  },
];

const MOCK_TICKETS: SupportTicket[] = [
  {
    id: "tk1", userId: "u2", userName: "Priya Nair",
    category: "payment", subject: "Refund not received after cancellation",
    description: "I cancelled my session with Rahul Dravid Jr. on March 9th but haven't received my refund of ₹3,600 yet. It has been over 2 weeks.",
    status: "in_progress", priority: "high", assignedTo: "Admin",
    createdAt: "2026-03-10T09:00:00", updatedAt: "2026-03-22T10:00:00",
    messages: [
      { from: "user", text: "I cancelled my session on March 9th and was promised a refund within 5-7 business days. It's been 13 days and no refund yet. Please help.", timestamp: "2026-03-10T09:00:00", authorName: "Priya Nair" },
      { from: "admin", text: "Hi Priya, thank you for reaching out. I've escalated this to our payments team. Our refund typically takes 7-10 business days to reflect. I'll update you shortly.", timestamp: "2026-03-11T14:00:00", authorName: "Admin" },
      { from: "user", text: "It's been more than 10 days now. Still no refund.", timestamp: "2026-03-22T09:30:00", authorName: "Priya Nair" },
    ],
  },
  {
    id: "tk2", userId: "u5", userName: "Liam Chen",
    category: "coach_complaint", subject: "Coach arrived 30 minutes late to session",
    description: "Brett Thompson arrived 30 minutes late to our session on March 21st. The session was cut short and I still paid full price.",
    status: "open", priority: "medium", assignedTo: undefined,
    createdAt: "2026-03-21T18:00:00", updatedAt: "2026-03-21T18:00:00",
    messages: [
      { from: "user", text: "The coach was 30 minutes late today. I paid for a 1-hour session but only got 30 minutes. I want a partial refund or credit for the lost time.", timestamp: "2026-03-21T18:00:00", authorName: "Liam Chen" },
    ],
  },
  {
    id: "tk3", userId: "u3", userName: "Jake Turner",
    category: "booking", subject: "Unable to reschedule upcoming session",
    description: "I'm trying to reschedule my session with Steve Mitchell but the app won't let me pick a new date. Getting an error.",
    status: "resolved", priority: "low", assignedTo: "Employee",
    createdAt: "2026-03-18T11:00:00", updatedAt: "2026-03-20T15:00:00",
    messages: [
      { from: "user", text: "I need to reschedule my session with Steve but the reschedule button doesn't work. Please help.", timestamp: "2026-03-18T11:00:00", authorName: "Jake Turner" },
      { from: "admin", text: "Hi Jake! We've identified a temporary issue with our reschedule feature. As a workaround, please cancel the session and rebook. You'll retain any loyalty credits.", timestamp: "2026-03-18T15:00:00", authorName: "Employee" },
      { from: "user", text: "That worked, thank you!", timestamp: "2026-03-20T14:30:00", authorName: "Jake Turner" },
      { from: "admin", text: "Great! Marking this as resolved. The bug has been fixed in our latest update.", timestamp: "2026-03-20T15:00:00", authorName: "Employee" },
    ],
  },
  {
    id: "tk4", userId: "u1", userName: "Arjun Mehta",
    category: "general", subject: "Can I book sessions in advance for 3 months?",
    description: "I want to plan my training schedule and book multiple sessions with Virat Sharma for the next 3 months.",
    status: "closed", priority: "low", assignedTo: "Employee",
    createdAt: "2026-03-15T10:00:00", updatedAt: "2026-03-16T09:00:00",
    messages: [
      { from: "user", text: "I want to block time with Virat Sharma for the next 3 months. Can I book multiple sessions at once?", timestamp: "2026-03-15T10:00:00", authorName: "Arjun Mehta" },
      { from: "admin", text: "Hi Arjun! Yes, you can book up to 30 days in advance. For long-term planning beyond that, please contact us and we can arrange a custom training package with the coach directly.", timestamp: "2026-03-15T14:00:00", authorName: "Employee" },
      { from: "user", text: "Perfect, thanks!", timestamp: "2026-03-16T08:30:00", authorName: "Arjun Mehta" },
    ],
  },
  {
    id: "tk5", userId: "u7", userName: "Rahul Singh",
    category: "payment", subject: "Double charged for a single session",
    description: "I was charged twice for booking session b1021. My bank statement shows two deductions of ₹8,000 each.",
    status: "in_progress", priority: "high", assignedTo: "Admin",
    createdAt: "2026-03-08T10:00:00", updatedAt: "2026-03-22T09:00:00",
    messages: [
      { from: "user", text: "I've been charged ₹16,000 instead of ₹8,000 for booking b1021. Please refund the extra charge immediately.", timestamp: "2026-03-08T10:00:00", authorName: "Rahul Singh" },
      { from: "admin", text: "Hi Rahul, I sincerely apologize for this inconvenience. I'm investigating this transaction now. We'll resolve this within 24 hours.", timestamp: "2026-03-08T11:30:00", authorName: "Admin" },
      { from: "user", text: "It's been 2 weeks. What's the status?", timestamp: "2026-03-22T08:45:00", authorName: "Rahul Singh" },
    ],
  },
  {
    id: "tk6", userId: "u8", userName: "Meera Patel",
    category: "booking", subject: "Coach cancelled session with no notice",
    description: "Priya Kumari cancelled our session on March 13th with only 1 hour notice. I had already travelled to the venue.",
    status: "waiting_user", priority: "medium", assignedTo: "Admin",
    createdAt: "2026-03-13T17:00:00", updatedAt: "2026-03-20T11:00:00",
    messages: [
      { from: "user", text: "Coach cancelled my session with only 1 hour notice. I had already reached the venue. I want a full refund plus compensation for travel.", timestamp: "2026-03-13T17:00:00", authorName: "Meera Patel" },
      { from: "admin", text: "Hi Meera, I'm very sorry for this experience. We've issued a full refund and added ₹500 credit to your account. We've also notified the coach about our cancellation policy. Are you satisfied with this resolution?", timestamp: "2026-03-20T11:00:00", authorName: "Admin" },
    ],
  },
];

type AdminContextType = {
  adminRole: AdminRole;
  setAdminRole: (role: AdminRole) => Promise<void>;
  permissions: typeof RBAC_PERMISSIONS[AdminRole];
  transactions: Transaction[];
  payouts: Payout[];
  platformUsers: PlatformUser[];
  tickets: SupportTicket[];
  createTicket: (ticket: Omit<SupportTicket, "id" | "createdAt" | "updatedAt" | "messages">) => Promise<void>;
  addTicketMessage: (ticketId: string, message: Omit<TicketMessage, "timestamp">) => Promise<void>;
  updateTicketStatus: (ticketId: string, status: TicketStatus, assignedTo?: string) => Promise<void>;
  processCoachPayout: (payoutId: string) => Promise<void>;
};

const AdminContext = createContext<AdminContextType | null>(null);

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used within AdminProvider");
  return ctx;
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [adminRole, setAdminRoleState] = useState<AdminRole>("super_admin");
  const [transactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
  const [payouts, setPayouts] = useState<Payout[]>(MOCK_PAYOUTS);
  const [platformUsers] = useState<PlatformUser[]>(MOCK_PLATFORM_USERS);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    const storedRole = await AsyncStorage.getItem("admin_role");
    if (storedRole) setAdminRoleState(storedRole as AdminRole);

    const storedTickets = await AsyncStorage.getItem("support_tickets");
    if (storedTickets) {
      setTickets(JSON.parse(storedTickets));
    } else {
      setTickets(MOCK_TICKETS);
    }
  };

  const setAdminRole = async (role: AdminRole) => {
    setAdminRoleState(role);
    await AsyncStorage.setItem("admin_role", role);
  };

  const createTicket = async (ticket: Omit<SupportTicket, "id" | "createdAt" | "updatedAt" | "messages">) => {
    const now = new Date().toISOString();
    const newTicket: SupportTicket = {
      ...ticket,
      id: `tk${Date.now()}`,
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    const updated = [newTicket, ...tickets];
    setTickets(updated);
    await AsyncStorage.setItem("support_tickets", JSON.stringify(updated));
  };

  const addTicketMessage = async (ticketId: string, message: Omit<TicketMessage, "timestamp">) => {
    const now = new Date().toISOString();
    const updated = tickets.map((t) =>
      t.id === ticketId
        ? { ...t, messages: [...t.messages, { ...message, timestamp: now }], updatedAt: now }
        : t
    );
    setTickets(updated);
    await AsyncStorage.setItem("support_tickets", JSON.stringify(updated));
  };

  const updateTicketStatus = async (ticketId: string, status: TicketStatus, assignedTo?: string) => {
    const now = new Date().toISOString();
    const updated = tickets.map((t) =>
      t.id === ticketId ? { ...t, status, assignedTo: assignedTo ?? t.assignedTo, updatedAt: now } : t
    );
    setTickets(updated);
    await AsyncStorage.setItem("support_tickets", JSON.stringify(updated));
  };

  const processCoachPayout = async (payoutId: string) => {
    const updated = payouts.map((p) =>
      p.id === payoutId ? { ...p, payoutStatus: "processed" as PayoutStatus } : p
    );
    setPayouts(updated);
  };

  return (
    <AdminContext.Provider value={{
      adminRole,
      setAdminRole,
      permissions: RBAC_PERMISSIONS[adminRole],
      transactions,
      payouts,
      platformUsers,
      tickets,
      createTicket,
      addTicketMessage,
      updateTicketStatus,
      processCoachPayout,
    }}>
      {children}
    </AdminContext.Provider>
  );
}
