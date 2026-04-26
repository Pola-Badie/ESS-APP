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
  userName: string;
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

export interface TaskSubmission {
  comment: string;
  fileNames: string[];
  submittedAt: string;
  isEdited?: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedToId: string;
  assignedToName: string;
  assignedById: string;
  assignedByName: string;
  gradeClass: string;
  dueDate: string;
  createdAt: string;
  status: "Pending" | "Submitted" | "Reviewed";
  submission?: TaskSubmission;
  isEdited?: boolean;
}

const ANNOUNCEMENTS_KEY = "@ess_announcements";
const ANN_DEFAULTS_KEY = "@ess_ann_defaults_v2";
const TRIPS_KEY = "@ess_trips";
const ATTENDANCE_KEY = "@ess_attendance";
const QR_SESSION_KEY = "@ess_qr_session";
const TASKS_KEY = "@ess_tasks";

const DEFAULT_TASKS: Task[] = [
  {
    id: "t1",
    title: "Prepare Sunday Lesson — Sermon on the Mount",
    description: "Prepare a 20-minute lesson on Matthew 5:1-12 for Grade 12. Include an activity or discussion question. Send slides or handout if you have one.",
    assignedToId: "2",
    assignedToName: "Mark Girgis",
    assignedById: "3",
    assignedByName: "Father Bishoy",
    gradeClass: "Grade 12",
    dueDate: "May 10, 2026",
    createdAt: "April 24, 2026",
    status: "Pending",
  },
  {
    id: "t2",
    title: "Worship Song List — May",
    description: "Prepare the list of praise songs and hymns for the month of May. Provide the song names, verses, and any YouTube links for rehearsal.",
    assignedToId: "2",
    assignedToName: "Mark Girgis",
    assignedById: "3",
    assignedByName: "Father Bishoy",
    gradeClass: "All Grades",
    dueDate: "May 3, 2026",
    createdAt: "April 22, 2026",
    status: "Submitted",
    submission: {
      comment: "Song list attached. We have 4 hymns and 2 praise songs. Links included for the new ones.",
      fileNames: ["may_song_list.pdf", "rehearsal_links.docx"],
      submittedAt: "April 28, 2026",
    },
  },
  {
    id: "t3",
    title: "Attendance Report — April",
    description: "Compile the April attendance records and write a short summary note on student engagement and any absences to follow up on.",
    assignedToId: "2",
    assignedToName: "Mark Girgis",
    assignedById: "3",
    assignedByName: "Father Bishoy",
    gradeClass: "Grade 10-12",
    dueDate: "April 30, 2026",
    createdAt: "April 20, 2026",
    status: "Reviewed",
    submission: {
      comment: "All records compiled. 3 students had 2+ absences — I will follow up with them this Sunday.",
      fileNames: ["april_attendance.xlsx"],
      submittedAt: "April 29, 2026",
    },
  },
  {
    id: "t4",
    title: "Prepare Arts & Crafts Activity — May",
    description: "Design a simple craft activity related to the Resurrection theme for Grade 10 students. Prepare materials list and step-by-step instructions.",
    assignedToId: "4",
    assignedToName: "Sarah Nabil",
    assignedById: "3",
    assignedByName: "Father Bishoy",
    gradeClass: "Grade 10",
    dueDate: "May 8, 2026",
    createdAt: "April 25, 2026",
    status: "Pending",
  },
  {
    id: "t5",
    title: "Bible Quiz Questions — Acts of the Apostles",
    description: "Prepare 20 multiple-choice quiz questions covering Acts chapters 1–10. Include an answer key. Quiz will be used on May 18th.",
    assignedToId: "4",
    assignedToName: "Sarah Nabil",
    assignedById: "3",
    assignedByName: "Father Bishoy",
    gradeClass: "Grade 11",
    dueDate: "May 15, 2026",
    createdAt: "April 23, 2026",
    status: "Submitted",
    submission: {
      comment: "Here are the 20 questions with answer key. Arranged from easy to hard. Let me know if you'd like any changes.",
      fileNames: ["quiz_acts_1_10.docx", "answer_key.pdf"],
      submittedAt: "April 27, 2026",
    },
  },
  {
    id: "t6",
    title: "Prepare Parent Communication Letter — May",
    description: "Draft the monthly letter to parents summarizing upcoming events, the trip registration deadline, and exam reminders.",
    assignedToId: "5",
    assignedToName: "Peter Samir",
    assignedById: "3",
    assignedByName: "Father Bishoy",
    gradeClass: "All Grades",
    dueDate: "May 1, 2026",
    createdAt: "April 21, 2026",
    status: "Submitted",
    submission: {
      comment: "Draft letter attached. Added a note about the museum trip. Please review before printing.",
      fileNames: ["parent_letter_may.docx"],
      submittedAt: "April 26, 2026",
    },
  },
  {
    id: "t7",
    title: "Setup Classroom for Exam Week",
    description: "Arrange the classroom seating plan for exam week and print the seating chart. Ensure enough answer sheets are stocked.",
    assignedToId: "5",
    assignedToName: "Peter Samir",
    assignedById: "3",
    assignedByName: "Father Bishoy",
    gradeClass: "Grade 10-12",
    dueDate: "May 17, 2026",
    createdAt: "April 26, 2026",
    status: "Pending",
  },
];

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
    imageUrl: "https://picsum.photos/seed/grandegyptianmuseum/800/450",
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

export const GRADE_ENROLLMENT: Record<string, number> = {
  "Grade 10": 6,
  "Grade 11": 6,
  "Grade 12": 6,
};

export const STUDENT_PHONES: Record<string, string> = {
  s10_1: "010-1234-5678",
  s10_2: "011-2345-6789",
  s10_3: "012-3456-7890",
  s10_4: "015-3456-7890",
  s10_5: "010-1122-3344",
  s11_1: "011-2233-4455",
  s11_2: "012-3344-5566",
  s11_3: "015-4455-6677",
  s11_4: "010-5566-7788",
  s11_5: "011-6677-8899",
  s12_1: "012-7788-9900",
  s12_2: "015-8899-0011",
  s12_3: "010-9901-1223",
  s12_4: "011-0011-2234",
  s12_5: "012-1122-3345",
};

const DEFAULT_ATTENDANCE: AttendanceRecord[] = [
  // ── April 27 ───────────────────────────────────────────────────────────
  { id: "att1",  userId: "s12_1", userName: "Pola Hany",     date: "Saturday, April 26, 2026", className: "Grade 12", timestamp: 1745733600000 },
  { id: "att2",  userId: "s12_2", userName: "Mary Emad",     date: "Saturday, April 26, 2026", className: "Grade 12", timestamp: 1745733660000 },
  { id: "att3",  userId: "s12_3", userName: "Karim Raafat",  date: "Saturday, April 26, 2026", className: "Grade 12", timestamp: 1745733720000 },
  { id: "att37", userId: "s12_4", userName: "Christine Emad",date: "Saturday, April 26, 2026", className: "Grade 12", timestamp: 1745733740000 },
  { id: "att4",  userId: "s11_1", userName: "Mina Aziz",     date: "Saturday, April 26, 2026", className: "Grade 11", timestamp: 1745733780000 },
  { id: "att5",  userId: "s11_2", userName: "Nadia Raouf",   date: "Saturday, April 26, 2026", className: "Grade 11", timestamp: 1745733840000 },
  { id: "att33", userId: "s11_4", userName: "Reem Hanna",    date: "Saturday, April 26, 2026", className: "Grade 11", timestamp: 1745733860000 },
  { id: "att34", userId: "s11_5", userName: "David Haber",   date: "Saturday, April 26, 2026", className: "Grade 11", timestamp: 1745733880000 },
  { id: "att6",  userId: "s10_1", userName: "Marina Adel",   date: "Saturday, April 26, 2026", className: "Grade 10", timestamp: 1745733900000 },
  { id: "att7",  userId: "s10_2", userName: "Bishoy Nader",  date: "Saturday, April 26, 2026", className: "Grade 10", timestamp: 1745733960000 },
  { id: "att28", userId: "s10_4", userName: "Nadia Samir",   date: "Saturday, April 26, 2026", className: "Grade 10", timestamp: 1745733980000 },
  { id: "att29", userId: "s10_5", userName: "Peter Adly",    date: "Saturday, April 26, 2026", className: "Grade 10", timestamp: 1745734000000 },

  // ── April 19 ───────────────────────────────────────────────────────────
  { id: "att9",  userId: "s12_1", userName: "Pola Hany",     date: "Saturday, April 19, 2026", className: "Grade 12", timestamp: 1745128800000 },
  { id: "att10", userId: "s12_2", userName: "Mary Emad",     date: "Saturday, April 19, 2026", className: "Grade 12", timestamp: 1745128860000 },
  { id: "att3b", userId: "s12_3", userName: "Karim Raafat",  date: "Saturday, April 19, 2026", className: "Grade 12", timestamp: 1745128870000 },
  { id: "att38", userId: "s12_4", userName: "Christine Emad",date: "Saturday, April 19, 2026", className: "Grade 12", timestamp: 1745128880000 },
  { id: "att11", userId: "s11_1", userName: "Mina Aziz",     date: "Saturday, April 19, 2026", className: "Grade 11", timestamp: 1745128920000 },
  { id: "att12", userId: "s11_2", userName: "Nadia Raouf",   date: "Saturday, April 19, 2026", className: "Grade 11", timestamp: 1745128980000 },
  { id: "att35", userId: "s11_4", userName: "Reem Hanna",    date: "Saturday, April 19, 2026", className: "Grade 11", timestamp: 1745129000000 },
  { id: "att36", userId: "s11_5", userName: "David Haber",   date: "Saturday, April 19, 2026", className: "Grade 11", timestamp: 1745129010000 },
  { id: "att14", userId: "s10_1", userName: "Marina Adel",   date: "Saturday, April 19, 2026", className: "Grade 10", timestamp: 1745129100000 },
  { id: "att15", userId: "s10_2", userName: "Bishoy Nader",  date: "Saturday, April 19, 2026", className: "Grade 10", timestamp: 1745129160000 },
  { id: "att30", userId: "s10_4", userName: "Nadia Samir",   date: "Saturday, April 19, 2026", className: "Grade 10", timestamp: 1745129180000 },
  { id: "att31", userId: "s10_5", userName: "Peter Adly",    date: "Saturday, April 19, 2026", className: "Grade 10", timestamp: 1745129200000 },

  // ── April 12 ───────────────────────────────────────────────────────────
  { id: "att16", userId: "s10_1", userName: "Marina Adel",   date: "Saturday, April 12, 2026", className: "Grade 10", timestamp: 1744524000000 },
  { id: "att17", userId: "s10_2", userName: "Bishoy Nader",  date: "Saturday, April 12, 2026", className: "Grade 10", timestamp: 1744524060000 },
  { id: "att18", userId: "s10_3", userName: "Rana George",   date: "Saturday, April 12, 2026", className: "Grade 10", timestamp: 1744524120000 },
  { id: "att32", userId: "s10_4", userName: "Nadia Samir",   date: "Saturday, April 12, 2026", className: "Grade 10", timestamp: 1744524130000 },
  { id: "att19", userId: "s11_1", userName: "Mina Aziz",     date: "Saturday, April 12, 2026", className: "Grade 11", timestamp: 1744524180000 },
  { id: "att20", userId: "s11_3", userName: "Youssef Hanna", date: "Saturday, April 12, 2026", className: "Grade 11", timestamp: 1744524240000 },
  { id: "att21", userId: "s12_1", userName: "Pola Hany",     date: "Saturday, April 12, 2026", className: "Grade 12", timestamp: 1744524300000 },
  { id: "att22", userId: "s12_3", userName: "Karim Raafat",  date: "Saturday, April 12, 2026", className: "Grade 12", timestamp: 1744524360000 },
  { id: "att39", userId: "s12_5", userName: "George Fawzy",  date: "Saturday, April 12, 2026", className: "Grade 12", timestamp: 1744524380000 },

  // ── April 5 ────────────────────────────────────────────────────────────
  { id: "att23", userId: "s12_1", userName: "Pola Hany",     date: "Saturday, April 5, 2026",  className: "Grade 12", timestamp: 1743919200000 },
  { id: "att24", userId: "s12_3", userName: "Karim Raafat",  date: "Saturday, April 5, 2026",  className: "Grade 12", timestamp: 1743919260000 },
  { id: "att40", userId: "s12_5", userName: "George Fawzy",  date: "Saturday, April 5, 2026",  className: "Grade 12", timestamp: 1743919270000 },
  { id: "att25", userId: "s11_2", userName: "Nadia Raouf",   date: "Saturday, April 5, 2026",  className: "Grade 11", timestamp: 1743919320000 },
  { id: "att26", userId: "s10_1", userName: "Marina Adel",   date: "Saturday, April 5, 2026",  className: "Grade 10", timestamp: 1743919380000 },
  { id: "att27", userId: "s10_2", userName: "Bishoy Nader",  date: "Saturday, April 5, 2026",  className: "Grade 10", timestamp: 1743919440000 },
];

const ATTENDANCE_DEFAULTS_KEY = "@ess_attendance_defaults_v3";

interface AppDataContextType {
  announcements: Announcement[];
  trips: Trip[];
  attendanceRecords: AttendanceRecord[];
  qrSession: QRSession | null;
  tasks: Task[];
  addAnnouncement: (a: Omit<Announcement, "id">) => void;
  markAttendance: (record: Omit<AttendanceRecord, "id">) => void;
  generateQR: (className: string) => QRSession;
  clearQR: () => void;
  registerForTrip: (tripId: string, userId: string) => void;
  getUserAttendance: (userId: string) => AttendanceRecord[];
  addTask: (t: Omit<Task, "id" | "createdAt" | "status">) => void;
  editTask: (id: string, updates: Partial<Pick<Task, "title" | "description" | "gradeClass" | "dueDate" | "assignedToId" | "assignedToName">>) => void;
  deleteTask: (id: string) => void;
  submitTask: (id: string, submission: TaskSubmission) => void;
  deleteSubmission: (id: string) => void;
  markTaskReviewed: (id: string) => void;
  isLoadingData: boolean;
}

const AppDataContext = createContext<AppDataContextType>({
  announcements: [],
  trips: [],
  attendanceRecords: [],
  qrSession: null,
  tasks: [],
  addAnnouncement: () => {},
  markAttendance: () => {},
  generateQR: () => ({ code: "", generatedAt: 0, className: "", expiresIn: 0 }),
  clearQR: () => {},
  registerForTrip: () => {},
  getUserAttendance: () => [],
  addTask: () => {},
  editTask: () => {},
  deleteTask: () => {},
  submitTask: () => {},
  deleteSubmission: () => {},
  markTaskReviewed: () => {},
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
  const [tasks, setTasks] = useState<Task[]>(DEFAULT_TASKS);
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [annData, tripData, attData, qrData, taskData] = await Promise.all([
        AsyncStorage.getItem(ANNOUNCEMENTS_KEY),
        AsyncStorage.getItem(TRIPS_KEY),
        AsyncStorage.getItem(ATTENDANCE_KEY),
        AsyncStorage.getItem(QR_SESSION_KEY),
        AsyncStorage.getItem(TASKS_KEY),
      ]);
      const annDefaultsSeeded = await AsyncStorage.getItem(ANN_DEFAULTS_KEY);
      if (!annDefaultsSeeded) {
        const defaultIds = new Set(DEFAULT_ANNOUNCEMENTS.map((a) => a.id));
        const userCreated = annData
          ? (JSON.parse(annData) as Announcement[]).filter((a) => !defaultIds.has(a.id))
          : [];
        const freshAnn = [...DEFAULT_ANNOUNCEMENTS, ...userCreated];
        setAnnouncements(freshAnn);
        AsyncStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(freshAnn));
        AsyncStorage.setItem(ANN_DEFAULTS_KEY, "1");
      } else if (annData) {
        setAnnouncements(JSON.parse(annData));
      }
      if (tripData) setTrips(JSON.parse(tripData));
      const defaultsSeeded = await AsyncStorage.getItem(ATTENDANCE_DEFAULTS_KEY);
      if (!defaultsSeeded) {
        const realScans = attData
          ? (JSON.parse(attData) as AttendanceRecord[]).filter((r) => !r.id.startsWith("att"))
          : [];
        const fresh = [...DEFAULT_ATTENDANCE, ...realScans];
        setAttendanceRecords(fresh);
        AsyncStorage.setItem(ATTENDANCE_KEY, JSON.stringify(fresh));
        AsyncStorage.setItem(ATTENDANCE_DEFAULTS_KEY, "1");
      } else if (attData) {
        setAttendanceRecords(JSON.parse(attData));
      } else {
        setAttendanceRecords(DEFAULT_ATTENDANCE);
        AsyncStorage.setItem(ATTENDANCE_KEY, JSON.stringify(DEFAULT_ATTENDANCE));
      }
      if (taskData) {
        const stored: Task[] = JSON.parse(taskData);
        const storedIds = new Set(stored.map((t) => t.id));
        const newDefaults = DEFAULT_TASKS.filter((t) => !storedIds.has(t.id));
        setTasks([...stored, ...newDefaults]);
      }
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

  function addTask(t: Omit<Task, "id" | "createdAt" | "status">) {
    const newTask: Task = {
      ...t,
      id: generateId(),
      createdAt: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
      status: "Pending",
    };
    const updated = [newTask, ...tasks];
    setTasks(updated);
    AsyncStorage.setItem(TASKS_KEY, JSON.stringify(updated));
  }

  function editTask(id: string, updates: Partial<Pick<Task, "title" | "description" | "gradeClass" | "dueDate" | "assignedToId" | "assignedToName">>) {
    const updated = tasks.map((t) =>
      t.id === id ? { ...t, ...updates, isEdited: true } : t
    );
    setTasks(updated);
    AsyncStorage.setItem(TASKS_KEY, JSON.stringify(updated));
  }

  function deleteTask(id: string) {
    const updated = tasks.filter((t) => t.id !== id);
    setTasks(updated);
    AsyncStorage.setItem(TASKS_KEY, JSON.stringify(updated));
  }

  function submitTask(id: string, submission: TaskSubmission) {
    const existing = tasks.find((t) => t.id === id);
    const isEdited = existing?.status === "Submitted" && !!existing.submission;
    const updated = tasks.map((t) =>
      t.id === id
        ? { ...t, status: "Submitted" as const, submission: { ...submission, isEdited: isEdited || undefined } }
        : t
    );
    setTasks(updated);
    AsyncStorage.setItem(TASKS_KEY, JSON.stringify(updated));
  }

  function deleteSubmission(id: string) {
    const updated = tasks.map((t) =>
      t.id === id ? { ...t, status: "Pending" as const, submission: undefined } : t
    );
    setTasks(updated);
    AsyncStorage.setItem(TASKS_KEY, JSON.stringify(updated));
  }

  function markTaskReviewed(id: string) {
    const updated = tasks.map((t) =>
      t.id === id ? { ...t, status: "Reviewed" as const } : t
    );
    setTasks(updated);
    AsyncStorage.setItem(TASKS_KEY, JSON.stringify(updated));
  }

  return (
    <AppDataContext.Provider
      value={{
        announcements,
        trips,
        attendanceRecords,
        qrSession,
        tasks,
        addAnnouncement,
        markAttendance,
        generateQR,
        clearQR,
        registerForTrip,
        getUserAttendance,
        addTask,
        editTask,
        deleteTask,
        submitTask,
        deleteSubmission,
        markTaskReviewed,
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
