import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export interface Announcement {
  id: string;
  title: string;
  preview: string;
  content: string;
  date: string;
  category: "Important" | "Reminder" | "Event";
  postedBy: string;
  imageUrl?: string;
}

export interface Trip {
  id: string;
  name: string;
  dateRange: string;
  location: string;
  description: string;
  cost?: string;
  whatToBring: string[];
  status: "Upcoming" | "Registration Open" | "Closed";
  coverImage?: string;
  registeredUsers?: string[];
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  date: string;
  className: string;
  timestamp: number;
}

export interface QRSession {
  code: string;
  generatedAt: number;
  className: string;
  expiresIn: number;
}

export interface Preparation {
  id: string;
  servantId: string;
  servantName: string;
  gradeClass: string;
  sundayDate: string;
  topic: string;
  bibleVerse: string;
  objective: string;
  materials: string;
  notes: string;
  submittedAt: string;
  status: "Submitted" | "Reviewed";
}

const ANNOUNCEMENTS_KEY = "@ess_announcements";
const TRIPS_KEY = "@ess_trips";
const ATTENDANCE_KEY = "@ess_attendance";
const QR_SESSION_KEY = "@ess_qr_session";
const PREPARATIONS_KEY = "@ess_preparations";

const DEFAULT_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "1",
    title: "Sunday Liturgy Schedule Change",
    preview: "This Sunday's liturgy will begin at 7:00 AM instead of the usual time...",
    content:
      "This Sunday's liturgy will begin at 7:00 AM instead of the usual 8:00 AM due to special celebrations. Please plan accordingly and make sure to arrive on time. All Sunday school classes will follow immediately after the liturgy.",
    date: "April 24, 2026",
    category: "Important",
    postedBy: "ESS Servants",
  },
  {
    id: "2",
    title: "Grand Egyptian Museum Trip",
    preview: "Registration is now open for our upcoming visit to the Grand Egyptian Museum...",
    content:
      "We are thrilled to announce that registration is now open for our upcoming educational trip to the Grand Egyptian Museum! This is an incredible opportunity to explore Egypt's rich history. The trip is scheduled for May 12th. Cost is 500 EGP per student.",
    date: "April 22, 2026",
    category: "Event",
    postedBy: "ESS Servants",
  },
  {
    id: "3",
    title: "Final Exams Reminder",
    preview: "Remember to study for the upcoming final exams scheduled for next month...",
    content:
      "A gentle reminder to all students: final exams are scheduled for next month. Please make sure to attend all classes and review your materials. Study guides will be distributed this Sunday. May God bless your studies!",
    date: "April 20, 2026",
    category: "Reminder",
    postedBy: "ESS Servants",
  },
];

const DEFAULT_TRIPS: Trip[] = [
  {
    id: "1",
    name: "Grand Egyptian Museum",
    dateRange: "May 12, 2026",
    location: "Giza, Cairo",
    description:
      "An educational and inspiring visit to the world-famous Grand Egyptian Museum. Explore thousands of years of history, including the treasures of King Tutankhamun.",
    cost: "500 EGP",
    whatToBring: ["Water bottle", "Comfortable shoes", "Sunscreen", "Small backpack", "Student ID"],
    status: "Registration Open",
    registeredUsers: [],
  },
  {
    id: "2",
    name: "Monastery of St. Paul",
    dateRange: "June 5–6, 2026",
    location: "Eastern Desert, Egypt",
    description:
      "A spiritual retreat to the ancient Monastery of St. Paul the Hermit, one of the oldest monasteries in the world. A time of prayer, reflection, and fellowship.",
    cost: "800 EGP",
    whatToBring: ["Modest clothing", "Sleeping bag", "Toiletries", "Bible", "Camera"],
    status: "Upcoming",
    registeredUsers: [],
  },
  {
    id: "3",
    name: "Beach Camp - North Coast",
    dateRange: "July 15–18, 2026",
    location: "North Coast, Alexandria",
    description:
      "Annual summer camp at the beautiful North Coast. A wonderful time of fun, sports, spiritual activities, and building friendships.",
    cost: "1,200 EGP",
    whatToBring: ["Swimwear", "Sunscreen", "Casual clothes", "Sports shoes", "Bible"],
    status: "Upcoming",
    registeredUsers: [],
  },
];

interface AppDataContextType {
  announcements: Announcement[];
  trips: Trip[];
  attendanceRecords: AttendanceRecord[];
  qrSession: QRSession | null;
  preparations: Preparation[];
  addAnnouncement: (a: Omit<Announcement, "id">) => void;
  markAttendance: (record: Omit<AttendanceRecord, "id">) => void;
  generateQR: (className: string) => QRSession;
  clearQR: () => void;
  registerForTrip: (tripId: string, userId: string) => void;
  getUserAttendance: (userId: string) => AttendanceRecord[];
  addPreparation: (p: Omit<Preparation, "id" | "submittedAt" | "status">) => void;
  markPreparationReviewed: (id: string) => void;
  isLoadingData: boolean;
}

const AppDataContext = createContext<AppDataContextType>({
  announcements: [],
  trips: [],
  attendanceRecords: [],
  qrSession: null,
  preparations: [],
  addAnnouncement: () => {},
  markAttendance: () => {},
  generateQR: () => ({
    code: "",
    generatedAt: 0,
    className: "",
    expiresIn: 0,
  }),
  clearQR: () => {},
  registerForTrip: () => {},
  getUserAttendance: () => [],
  addPreparation: () => {},
  markPreparationReviewed: () => {},
  isLoadingData: true,
});

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [announcements, setAnnouncements] = useState<Announcement[]>(DEFAULT_ANNOUNCEMENTS);
  const [trips, setTrips] = useState<Trip[]>(DEFAULT_TRIPS);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [qrSession, setQrSession] = useState<QRSession | null>(null);
  const [preparations, setPreparations] = useState<Preparation[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [annData, tripData, attData, qrData, prepData] = await Promise.all([
        AsyncStorage.getItem(ANNOUNCEMENTS_KEY),
        AsyncStorage.getItem(TRIPS_KEY),
        AsyncStorage.getItem(ATTENDANCE_KEY),
        AsyncStorage.getItem(QR_SESSION_KEY),
        AsyncStorage.getItem(PREPARATIONS_KEY),
      ]);
      if (annData) setAnnouncements(JSON.parse(annData));
      if (tripData) setTrips(JSON.parse(tripData));
      if (attData) setAttendanceRecords(JSON.parse(attData));
      if (prepData) setPreparations(JSON.parse(prepData));
      if (qrData) {
        const session = JSON.parse(qrData) as QRSession;
        const age = Date.now() - session.generatedAt;
        if (age < session.expiresIn) setQrSession(session);
      }
    } catch {
    } finally {
      setIsLoadingData(false);
    }
  }

  function addAnnouncement(a: Omit<Announcement, "id">) {
    const newA = { ...a, id: generateId() };
    const updated = [newA, ...announcements];
    setAnnouncements(updated);
    AsyncStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(updated));
  }

  function markAttendance(record: Omit<AttendanceRecord, "id">) {
    const newRecord = { ...record, id: generateId() };
    const updated = [...attendanceRecords, newRecord];
    setAttendanceRecords(updated);
    AsyncStorage.setItem(ATTENDANCE_KEY, JSON.stringify(updated));
  }

  function generateQR(className: string): QRSession {
    const session: QRSession = {
      code: generateId(),
      generatedAt: Date.now(),
      className,
      expiresIn: 10 * 60 * 1000,
    };
    setQrSession(session);
    AsyncStorage.setItem(QR_SESSION_KEY, JSON.stringify(session));
    return session;
  }

  function clearQR() {
    setQrSession(null);
    AsyncStorage.removeItem(QR_SESSION_KEY);
  }

  function registerForTrip(tripId: string, userId: string) {
    const updated = trips.map((t) => {
      if (t.id === tripId) {
        const registered = t.registeredUsers || [];
        if (!registered.includes(userId)) {
          return { ...t, registeredUsers: [...registered, userId] };
        }
      }
      return t;
    });
    setTrips(updated);
    AsyncStorage.setItem(TRIPS_KEY, JSON.stringify(updated));
  }

  function getUserAttendance(userId: string) {
    return attendanceRecords.filter((r) => r.userId === userId);
  }

  function addPreparation(p: Omit<Preparation, "id" | "submittedAt" | "status">) {
    const newPrep: Preparation = {
      ...p,
      id: generateId(),
      submittedAt: new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      status: "Submitted",
    };
    const updated = [newPrep, ...preparations];
    setPreparations(updated);
    AsyncStorage.setItem(PREPARATIONS_KEY, JSON.stringify(updated));
  }

  function markPreparationReviewed(id: string) {
    const updated = preparations.map((p) =>
      p.id === id ? { ...p, status: "Reviewed" as const } : p
    );
    setPreparations(updated);
    AsyncStorage.setItem(PREPARATIONS_KEY, JSON.stringify(updated));
  }

  return (
    <AppDataContext.Provider
      value={{
        announcements,
        trips,
        attendanceRecords,
        qrSession,
        preparations,
        addAnnouncement,
        markAttendance,
        generateQR,
        clearQR,
        registerForTrip,
        getUserAttendance,
        addPreparation,
        markPreparationReviewed,
        isLoadingData,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  return useContext(AppDataContext);
}
