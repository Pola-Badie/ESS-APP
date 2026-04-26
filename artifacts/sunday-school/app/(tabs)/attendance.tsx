import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GRADE_ENROLLMENT, STUDENT_PHONES, useAppData } from "@/context/AppDataContext";
import type { AttendanceRecord } from "@/context/AppDataContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
let QRCode: React.ComponentType<{ value: string; size: number }> | null = null;
try {
  QRCode = require("react-native-qrcode-svg").default;
} catch {
  QRCode = null;
}

const GRADES = ["Grade 10", "Grade 11", "Grade 12"] as const;
type Grade = typeof GRADES[number];

type Attendee = { userId: string; name: string };
type GradeStat = { count: number; enrolled: number; pct: number; attendees: Attendee[]; absentees: Attendee[] };

function getAvailableDates(records: AttendanceRecord[]): { label: string; full: string; ts: number }[] {
  const map = new Map<string, number>();
  for (const r of records) {
    if (!map.has(r.date) || r.timestamp > map.get(r.date)!) map.set(r.date, r.timestamp);
  }
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([full, ts]) => {
      const parts = full.split(", ");
      const short = parts.length >= 2 ? parts[1].replace(/\s*\d{4}$/, "") : full;
      return { label: short, full, ts };
    });
}

function computeStats(records: AttendanceRecord[], date: string): {
  overall: {
    count: number; enrolled: number; pct: number;
    attendees: (Attendee & { grade: string })[];
    absentees: (Attendee & { grade: string })[];
  };
  byGrade: Partial<Record<Grade, GradeStat>>;
} {
  const byGrade: Partial<Record<Grade, GradeStat>> = {};
  let overallCount = 0;
  let overallEnrolled = 0;
  const allAttendees: (Attendee & { grade: string })[] = [];
  const allAbsentees: (Attendee & { grade: string })[] = [];

  for (const grade of GRADES) {
    const gradeAllRecs = records.filter((r) => r.className === grade);
    const roster = new Map<string, string>();
    for (const r of gradeAllRecs) {
      if (!roster.has(r.userId)) roster.set(r.userId, r.userName);
    }
    const dateRecs = gradeAllRecs.filter((r) => r.date === date);
    const attendees: Attendee[] = dateRecs.map((r) => ({ userId: r.userId, name: r.userName }));
    const attendedIds = new Set(attendees.map((a) => a.userId));
    const absentees: Attendee[] = [];
    for (const [userId, name] of roster.entries()) {
      if (!attendedIds.has(userId)) absentees.push({ userId, name });
    }
    const count = attendees.length;
    const enrolled = GRADE_ENROLLMENT[grade] ?? roster.size;
    const pct = enrolled > 0 ? Math.round((count / enrolled) * 100) : 0;
    byGrade[grade] = { count, enrolled, pct, attendees, absentees };
    overallCount += count;
    overallEnrolled += enrolled;
    attendees.forEach((a) => allAttendees.push({ ...a, grade }));
    absentees.forEach((a) => allAbsentees.push({ ...a, grade }));
  }

  const pct = overallEnrolled > 0 ? Math.round((overallCount / overallEnrolled) * 100) : 0;
  return { overall: { count: overallCount, enrolled: overallEnrolled, pct, attendees: allAttendees, absentees: allAbsentees }, byGrade };
}

type AtRiskEntry = { userName: string; grade: string; lastSeen: string };

function computeAtRisk(records: AttendanceRecord[]): AtRiskEntry[] {
  const result: AtRiskEntry[] = [];
  for (const grade of GRADES) {
    const recs = records.filter((r) => r.className === grade);
    const sortedDates = [...new Set(recs.map((r) => r.date))].sort((a, b) => {
      const tA = Math.max(...recs.filter((r) => r.date === a).map((r) => r.timestamp));
      const tB = Math.max(...recs.filter((r) => r.date === b).map((r) => r.timestamp));
      return tB - tA;
    });
    if (sortedDates.length < 2) continue;
    const [last, prev] = sortedDates;
    const lastSet = new Set(recs.filter((r) => r.date === last).map((r) => r.userId));
    const prevSet = new Set(recs.filter((r) => r.date === prev).map((r) => r.userId));
    const roster = new Map<string, { userName: string; lastSeen: string; lastTs: number }>();
    for (const r of recs) {
      if (!roster.has(r.userId) || r.timestamp > roster.get(r.userId)!.lastTs) {
        roster.set(r.userId, { userName: r.userName, lastSeen: r.date, lastTs: r.timestamp });
      }
    }
    for (const [uid, info] of roster.entries()) {
      if (!lastSet.has(uid) && !prevSet.has(uid)) {
        result.push({ userName: info.userName, grade, lastSeen: info.lastSeen });
      }
    }
  }
  return result;
}

type Screen = "home" | "scanner" | "success" | "generate" | "qr_display";

function QRCodeBox({ value }: { value: string }) {
  const colors = useColors();
  if (!QRCode) return null;
  const QR = QRCode;
  return (
    <View style={[styles.qrBox, { backgroundColor: "#ffffff", borderColor: colors.border }]}>
      <QR value={value} size={200} />
    </View>
  );
}

export default function AttendanceScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { qrSession, generateQR, clearQR, markAttendance, getUserAttendance, attendanceRecords } = useAppData();
  const [screen, setScreen] = useState<Screen>("home");
  const [successDetails, setSuccessDetails] = useState({ date: "", className: "" });
  const [selectedClass, setSelectedClass] = useState("Grade 10-12");
  const [timeLeft, setTimeLeft] = useState(0);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const isServantOrAdmin = user?.role === "servant" || user?.role === "admin";
  const availableDates = isServantOrAdmin ? getAvailableDates(attendanceRecords) : [];
  const [selectedDate, setSelectedDate] = useState<string>("");
  const activeDate = selectedDate || availableDates[0]?.full || "";
  const stats = isServantOrAdmin && activeDate ? computeStats(attendanceRecords, activeDate) : null;
  const atRisk = isServantOrAdmin ? computeAtRisk(attendanceRecords) : [];

  type DetailModal = {
    title: string;
    date: string;
    attendees: { userId: string; name: string; grade?: string }[];
    absentees: { userId: string; name: string; grade?: string }[];
    count: number;
    enrolled: number;
  };
  const [detailModal, setDetailModal] = useState<DetailModal | null>(null);
  const userAttendance = user ? getUserAttendance(user.id) : [];

  useEffect(() => {
    if (!qrSession) return;
    const interval = setInterval(() => {
      const elapsed = Date.now() - qrSession.generatedAt;
      const remaining = Math.max(0, Math.floor((qrSession.expiresIn - elapsed) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) clearQR();
    }, 1000);
    return () => clearInterval(interval);
  }, [qrSession]);

  function handleScanQR() {
    if (!qrSession) {
      Alert.alert("No Active QR", "No active attendance QR code found. Ask your servant to generate one.");
      return;
    }
    const elapsed = Date.now() - qrSession.generatedAt;
    if (elapsed > qrSession.expiresIn) {
      Alert.alert("QR Expired", "This QR code has expired. Ask your servant for a new one.");
      return;
    }
    if (user) {
      const today = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      });
      markAttendance({
        userId: user.id,
        userName: user.name,
        date: today,
        className: qrSession.className,
        timestamp: Date.now(),
      });
      setSuccessDetails({ date: today, className: qrSession.className });
      setScreen("success");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }

  function handleGenerateQR() {
    generateQR(selectedClass);
    setScreen("qr_display");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }

  function renderHome() {
    return (
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 34 + 84 : 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>Attendance</Text>

        {!isServantOrAdmin ? (
          <>
            <TouchableOpacity
              style={[styles.bigCard, { backgroundColor: colors.primary }]}
              onPress={() => setScreen("scanner")}
              testID="scan-qr-button"
            >
              <View style={styles.bigCardIcon}>
                <Feather name="camera" size={36} color="#ffffff" />
              </View>
              <Text style={styles.bigCardTitle}>Mark Your Attendance</Text>
              <Text style={styles.bigCardSub}>Tap to scan the QR code shown by your servant</Text>
            </TouchableOpacity>

            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                My Attendance History
              </Text>
              <Text style={[styles.countBadge, { color: colors.primary, backgroundColor: colors.muted }]}>
                {userAttendance.length} sessions
              </Text>
            </View>
            {userAttendance.length === 0 ? (
              <View style={[styles.emptyState, { borderColor: colors.border }]}>
                <Feather name="calendar" size={32} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  No attendance records yet
                </Text>
              </View>
            ) : (
              userAttendance
                .slice()
                .reverse()
                .map((r) => (
                  <View
                    key={r.id}
                    style={[styles.recordCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  >
                    <View style={[styles.greenDot, { backgroundColor: colors.success }]} />
                    <View style={styles.recordContent}>
                      <Text style={[styles.recordClass, { color: colors.foreground }]}>
                        {r.className}
                      </Text>
                      <Text style={[styles.recordDate, { color: colors.mutedForeground }]}>
                        {r.date}
                      </Text>
                    </View>
                    <Feather name="check-circle" size={18} color={colors.success} />
                  </View>
                ))
            )}
          </>
        ) : (
          <>
            <TouchableOpacity
              style={[styles.bigCard, { backgroundColor: colors.primary }]}
              onPress={() => setScreen("generate")}
              testID="generate-qr-button"
            >
              <View style={styles.bigCardIcon}>
                <Feather name="grid" size={36} color="#ffffff" />
              </View>
              <Text style={styles.bigCardTitle}>Generate QR Code</Text>
              <Text style={styles.bigCardSub}>Create a timed QR code for attendance tracking</Text>
            </TouchableOpacity>

            {qrSession && (
              <TouchableOpacity
                style={[styles.activeQRBanner, { backgroundColor: colors.success + "20", borderColor: colors.success }]}
                onPress={() => setScreen("qr_display")}
              >
                <View style={styles.activeQRRow}>
                  <View style={styles.pulsingDot}>
                    <View style={[styles.dot, { backgroundColor: colors.success }]} />
                  </View>
                  <View style={styles.flex}>
                    <Text style={[styles.activeQRTitle, { color: colors.success }]}>
                      Active QR — {qrSession.className}
                    </Text>
                    <Text style={[styles.activeQRTime, { color: colors.mutedForeground }]}>
                      Expires in {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
                    </Text>
                  </View>
                  <Feather name="chevron-right" size={18} color={colors.success} />
                </View>
              </TouchableOpacity>
            )}

            {/* ── Attendance Stats ─────────────────────────── */}
            {availableDates.length > 0 && (
              <View style={[statStyles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={statStyles.cardHeader}>
                  <Feather name="bar-chart-2" size={16} color={colors.primary} />
                  <Text style={[statStyles.cardTitle, { color: colors.foreground }]}>Attendance Stats</Text>
                </View>

                {/* Date chips */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={statStyles.dateScroll} contentContainerStyle={statStyles.dateChips}>
                  {availableDates.map((d) => {
                    const active = activeDate === d.full;
                    return (
                      <TouchableOpacity
                        key={d.full}
                        onPress={() => setSelectedDate(d.full)}
                        style={[statStyles.dateChip, { backgroundColor: active ? colors.primary : colors.muted }]}
                      >
                        <Text style={[statStyles.dateChipText, { color: active ? "#fff" : colors.mutedForeground }]}>
                          {d.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                {stats && (
                  <>
                    {/* Overall — tappable */}
                    <TouchableOpacity
                      style={statStyles.overallRow}
                      onPress={() => setDetailModal({
                        title: "All Grades",
                        date: activeDate,
                        attendees: stats.overall.attendees.map((a) => ({ userId: a.userId, name: a.name, grade: a.grade })),
                        absentees: stats.overall.absentees.map((a) => ({ userId: a.userId, name: a.name, grade: a.grade })),
                        count: stats.overall.count,
                        enrolled: stats.overall.enrolled,
                      })}
                      activeOpacity={0.7}
                    >
                      <Text style={[statStyles.overallCount, { color: colors.foreground }]}>
                        {stats.overall.count}/{stats.overall.enrolled}
                      </Text>
                      <View style={statStyles.pctBadgeWrap}>
                        <Text style={[statStyles.pctBig, { color: colors.primary }]}>{stats.overall.pct}%</Text>
                        <Text style={[statStyles.pctLabel, { color: colors.mutedForeground }]}>tap for details</Text>
                      </View>
                    </TouchableOpacity>
                    <View style={[statStyles.bar, { backgroundColor: colors.muted }]}>
                      <View style={[statStyles.barFill, { width: `${stats.overall.pct}%` as any, backgroundColor: colors.primary }]} />
                    </View>

                    {/* Per-grade rows — each tappable */}
                    <View style={[statStyles.divider, { backgroundColor: colors.border }]} />
                    {GRADES.map((g) => {
                      const gs = stats.byGrade[g];
                      if (!gs) return null;
                      const gradeColors: Record<string, string> = { "Grade 10": "#3b82f6", "Grade 11": "#8b5cf6", "Grade 12": "#7a4a2a" };
                      const gc = gradeColors[g] ?? colors.primary;
                      return (
                        <TouchableOpacity
                          key={g}
                          style={statStyles.gradeRow}
                          activeOpacity={0.7}
                          onPress={() => setDetailModal({
                            title: g,
                            date: activeDate,
                            attendees: gs.attendees.map((a) => ({ userId: a.userId, name: a.name })),
                            absentees: gs.absentees.map((a) => ({ userId: a.userId, name: a.name })),
                            count: gs.count,
                            enrolled: gs.enrolled,
                          })}
                        >
                          <View style={[statStyles.gradeDot, { backgroundColor: gc }]} />
                          <Text style={[statStyles.gradeName, { color: colors.foreground }]}>{g}</Text>
                          <Text style={[statStyles.gradeCount, { color: colors.mutedForeground }]}>
                            {gs.count}/{gs.enrolled}
                          </Text>
                          <View style={[statStyles.gradeBarBg, { backgroundColor: colors.muted }]}>
                            <View style={[statStyles.gradeBarFill, { width: `${gs.pct}%` as any, backgroundColor: gc }]} />
                          </View>
                          <Text style={[statStyles.gradePct, { color: gc }]}>{gs.pct}%</Text>
                          <Feather name="chevron-right" size={12} color={colors.mutedForeground} />
                        </TouchableOpacity>
                      );
                    })}
                  </>
                )}
              </View>
            )}

            {/* ── At-Risk Students ─────────────────────────── */}
            {atRisk.length > 0 && (
              <View style={[statStyles.riskCard, { backgroundColor: "#fff3e0", borderColor: "#f59e0b" }]}>
                <View style={statStyles.riskHeader}>
                  <Feather name="alert-triangle" size={15} color="#d97706" />
                  <Text style={[statStyles.riskTitle, { color: "#92400e" }]}>
                    Absent 2+ Weeks ({atRisk.length})
                  </Text>
                </View>
                {atRisk.map((s, i) => (
                  <View
                    key={`${s.userName}-${i}`}
                    style={[
                      statStyles.riskRow,
                      i < atRisk.length - 1 && { borderBottomWidth: 1, borderBottomColor: "#f59e0b40" },
                    ]}
                  >
                    <View style={statStyles.riskAvatar}>
                      <Text style={statStyles.riskInitials}>
                        {s.userName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                      </Text>
                    </View>
                    <View style={statStyles.riskInfo}>
                      <Text style={[statStyles.riskName, { color: "#92400e" }]}>{s.userName}</Text>
                      <Text style={[statStyles.riskMeta, { color: "#b45309" }]}>
                        {s.grade} · Last seen: {s.lastSeen.replace("Saturday, ", "")}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* ── Detail Modal ─────────────────────────────── */}
            <Modal
              visible={detailModal !== null}
              transparent
              animationType="slide"
              onRequestClose={() => setDetailModal(null)}
            >
              <TouchableOpacity
                style={statStyles.modalBackdrop}
                activeOpacity={1}
                onPress={() => setDetailModal(null)}
              >
                <TouchableOpacity
                  activeOpacity={1}
                  style={[statStyles.modalSheet, { backgroundColor: colors.background }]}
                  onPress={() => {}}
                >
                  {/* Handle bar */}
                  <View style={[statStyles.modalHandle, { backgroundColor: colors.border }]} />

                  {/* Header */}
                  <View style={statStyles.modalHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={[statStyles.modalTitle, { color: colors.foreground }]}>
                        {detailModal?.title}
                      </Text>
                      <Text style={[statStyles.modalSub, { color: colors.mutedForeground }]}>
                        {detailModal?.date}
                      </Text>
                    </View>
                    <TouchableOpacity onPress={() => setDetailModal(null)}>
                      <Feather name="x" size={22} color={colors.mutedForeground} />
                    </TouchableOpacity>
                  </View>

                  {/* Summary pill */}
                  <View style={[statStyles.modalSummary, { backgroundColor: colors.muted }]}>
                    <Text style={[statStyles.modalSummaryText, { color: colors.foreground }]}>
                      {detailModal?.count} attended · {detailModal ? detailModal.enrolled - detailModal.count : 0} absent · {detailModal ? Math.round((detailModal.count / detailModal.enrolled) * 100) : 0}% rate
                    </Text>
                  </View>

                  {/* Student lists */}
                  <ScrollView style={statStyles.modalList} showsVerticalScrollIndicator={false}>
                    {/* ── Attended ── */}
                    {detailModal && detailModal.attendees.length > 0 && (
                      <View style={[statStyles.sectionLabel, { backgroundColor: colors.success + "18" }]}>
                        <Feather name="check-circle" size={13} color={colors.success} />
                        <Text style={[statStyles.sectionLabelText, { color: colors.success }]}>
                          Attended ({detailModal.attendees.length})
                        </Text>
                      </View>
                    )}
                    {detailModal?.attendees.map((a, i) => {
                      const phone = STUDENT_PHONES[a.userId];
                      return (
                        <View
                          key={`att-${a.userId}-${i}`}
                          style={[statStyles.modalRow, { borderBottomColor: colors.border }]}
                        >
                          <View style={[statStyles.modalAvatar, { backgroundColor: colors.primary + "20" }]}>
                            <Text style={[statStyles.modalInitials, { color: colors.primary }]}>
                              {a.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                            </Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={[statStyles.modalName, { color: colors.foreground }]}>{a.name}</Text>
                            <View style={statStyles.modalMeta}>
                              {a.grade && (
                                <Text style={[statStyles.modalGrade, { color: colors.mutedForeground }]}>{a.grade}</Text>
                              )}
                              {a.grade && phone && (
                                <Text style={[statStyles.modalMetaDot, { color: colors.mutedForeground }]}>·</Text>
                              )}
                              {phone && (
                                <Text style={[statStyles.modalPhone, { color: colors.primary }]}>{phone}</Text>
                              )}
                            </View>
                          </View>
                          <Feather name="check-circle" size={18} color={colors.success} />
                        </View>
                      );
                    })}

                    {/* ── Absent ── */}
                    {detailModal && detailModal.absentees.length > 0 && (
                      <View style={[statStyles.sectionLabel, { backgroundColor: "#fef2f2", marginTop: 8 }]}>
                        <Feather name="x-circle" size={13} color="#ef4444" />
                        <Text style={[statStyles.sectionLabelText, { color: "#ef4444" }]}>
                          Absent ({detailModal.absentees.length})
                        </Text>
                      </View>
                    )}
                    {detailModal?.absentees.map((a, i) => {
                      const phone = STUDENT_PHONES[a.userId];
                      return (
                        <View
                          key={`abs-${a.userId}-${i}`}
                          style={[statStyles.modalRow, { borderBottomColor: colors.border, opacity: 0.75 }]}
                        >
                          <View style={[statStyles.modalAvatar, { backgroundColor: "#fee2e2" }]}>
                            <Text style={[statStyles.modalInitials, { color: "#ef4444" }]}>
                              {a.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                            </Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={[statStyles.modalName, { color: colors.foreground }]}>{a.name}</Text>
                            <View style={statStyles.modalMeta}>
                              {a.grade && (
                                <Text style={[statStyles.modalGrade, { color: colors.mutedForeground }]}>{a.grade}</Text>
                              )}
                              {a.grade && phone && (
                                <Text style={[statStyles.modalMetaDot, { color: colors.mutedForeground }]}>·</Text>
                              )}
                              {phone && (
                                <Text style={[statStyles.modalPhone, { color: colors.mutedForeground }]}>{phone}</Text>
                              )}
                            </View>
                          </View>
                          <Feather name="x-circle" size={18} color="#ef4444" />
                        </View>
                      );
                    })}

                    {detailModal && detailModal.attendees.length === 0 && detailModal.absentees.length === 0 && (
                      <Text style={[statStyles.modalEmpty, { color: colors.mutedForeground }]}>
                        No records for this session.
                      </Text>
                    )}
                    <View style={{ height: 32 }} />
                  </ScrollView>
                </TouchableOpacity>
              </TouchableOpacity>
            </Modal>
          </>
        )}
      </ScrollView>
    );
  }

  function renderScanner() {
    return (
      <View style={[styles.fullScreen, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <View style={styles.navBar}>
          <TouchableOpacity onPress={() => setScreen("home")}>
            <Feather name="arrow-left" size={24} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.navTitle, { color: colors.foreground }]}>Scan QR Code</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.scannerContent}>
          <View style={[styles.scanFrame, { borderColor: colors.primary }]}>
            <View style={[styles.corner, styles.cornerTL, { borderColor: colors.primary }]} />
            <View style={[styles.corner, styles.cornerTR, { borderColor: colors.primary }]} />
            <View style={[styles.corner, styles.cornerBL, { borderColor: colors.primary }]} />
            <View style={[styles.corner, styles.cornerBR, { borderColor: colors.primary }]} />
            <Feather name="camera" size={48} color={colors.primary} style={styles.cameraIcon} />
          </View>
          <Text style={[styles.scanInstruction, { color: colors.mutedForeground }]}>
            Scan the QR code shown by the servant
          </Text>
          <TouchableOpacity
            style={[styles.simulateScanBtn, { backgroundColor: colors.primary }]}
            onPress={handleScanQR}
          >
            <Feather name="check" size={20} color="#ffffff" />
            <Text style={styles.simulateScanText}>Mark Attendance</Text>
          </TouchableOpacity>
          <Text style={[styles.qrHint, { color: colors.mutedForeground }]}>
            (On device: camera scanner coming soon — tap button above to mark attendance using active QR session)
          </Text>
        </View>
      </View>
    );
  }

  function renderSuccess() {
    return (
      <View
        style={[
          styles.fullScreen,
          styles.centered,
          { backgroundColor: colors.background, paddingTop: topPad },
        ]}
      >
        <View style={[styles.successCircle, { backgroundColor: colors.success + "20" }]}>
          <Feather name="check-circle" size={64} color={colors.success} />
        </View>
        <Text style={[styles.successTitle, { color: colors.foreground }]}>
          Attendance Recorded!
        </Text>
        <Text style={[styles.successSub, { color: colors.mutedForeground }]}>
          Your attendance has been successfully recorded.
        </Text>
        <View style={[styles.successDetails, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.detailRow}>
            <Feather name="calendar" size={16} color={colors.primary} />
            <Text style={[styles.detailText, { color: colors.foreground }]}>
              {successDetails.date}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Feather name="users" size={16} color={colors.primary} />
            <Text style={[styles.detailText, { color: colors.foreground }]}>
              {successDetails.className}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.homeButton, { backgroundColor: colors.primary }]}
          onPress={() => setScreen("home")}
        >
          <Text style={styles.homeButtonText}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  function renderGenerate() {
    return (
      <View style={[styles.fullScreen, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <View style={styles.navBar}>
          <TouchableOpacity onPress={() => setScreen("home")}>
            <Feather name="arrow-left" size={24} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.navTitle, { color: colors.foreground }]}>Generate QR</Text>
          <View style={{ width: 24 }} />
        </View>
        <ScrollView contentContainerStyle={styles.generateContent}>
          <Text style={[styles.generateLabel, { color: colors.mutedForeground }]}>Select Class</Text>
          {["Grade 10", "Grade 11", "Grade 12", "Grade 10-12"].map((cls) => (
            <TouchableOpacity
              key={cls}
              style={[
                styles.classOption,
                { backgroundColor: colors.card, borderColor: colors.border },
                selectedClass === cls && { borderColor: colors.primary, backgroundColor: colors.primary + "10" },
              ]}
              onPress={() => setSelectedClass(cls)}
            >
              <Text
                style={[
                  styles.classOptionText,
                  { color: colors.foreground },
                  selectedClass === cls && { color: colors.primary, fontFamily: "Inter_600SemiBold" },
                ]}
              >
                {cls}
              </Text>
              {selectedClass === cls && (
                <Feather name="check-circle" size={18} color={colors.primary} />
              )}
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={[styles.generateButton, { backgroundColor: colors.primary }]}
            onPress={handleGenerateQR}
          >
            <Feather name="grid" size={20} color="#ffffff" />
            <Text style={styles.generateButtonText}>Generate Today's QR</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  function renderQRDisplay() {
    if (!qrSession) {
      setScreen("home");
      return null;
    }
    return (
      <View
        style={[
          styles.fullScreen,
          styles.centered,
          { backgroundColor: colors.background, paddingTop: topPad },
        ]}
      >
        <View style={styles.navBar}>
          <TouchableOpacity onPress={() => setScreen("home")}>
            <Feather name="arrow-left" size={24} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.navTitle, { color: colors.foreground }]}>Attendance QR</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.qrDisplayContent}>
          <Text style={[styles.qrClassName, { color: colors.foreground }]}>
            {qrSession.className}
          </Text>
          <Text style={[styles.qrDate, { color: colors.mutedForeground }]}>
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </Text>
          <View style={[styles.qrBox, { backgroundColor: "#ffffff", borderColor: colors.border }]}>
            {QRCode ? (
              <QRCodeBox value={qrSession.code} />
            ) : (
              <View style={styles.qrPlaceholder}>
                <Feather name="grid" size={80} color={colors.primary} />
                <Text style={[styles.qrCodeText, { color: colors.foreground }]}>
                  {qrSession.code.slice(0, 12)}
                </Text>
              </View>
            )}
          </View>
          <View style={[styles.timerRow, { backgroundColor: colors.muted }]}>
            <Feather name="clock" size={16} color={timeLeft < 60 ? "#ef4444" : colors.primary} />
            <Text
              style={[
                styles.timerText,
                { color: timeLeft < 60 ? "#ef4444" : colors.primary },
              ]}
            >
              Expires in {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.endButton, { borderColor: "#ef4444" }]}
            onPress={() => {
              clearQR();
              setScreen("home");
            }}
          >
            <Text style={[styles.endButtonText, { color: "#ef4444" }]}>End Attendance</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {screen === "home" && renderHome()}
      {screen === "scanner" && renderScanner()}
      {screen === "success" && renderSuccess()}
      {screen === "generate" && renderGenerate()}
      {screen === "qr_display" && renderQRDisplay()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, gap: 14 },
  fullScreen: { flex: 1 },
  centered: { alignItems: "center", justifyContent: "center" },
  screenTitle: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -0.5, marginBottom: 4 },
  bigCard: {
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
    gap: 12,
  },
  bigCardIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  bigCardTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#ffffff", textAlign: "center" },
  bigCardSub: { fontSize: 14, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)", textAlign: "center" },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  countBadge: { fontSize: 12, fontFamily: "Inter_500Medium", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  emptyState: { alignItems: "center", gap: 10, padding: 32, borderRadius: 16, borderWidth: 1, borderStyle: "dashed" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  recordCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  greenDot: { width: 8, height: 8, borderRadius: 4 },
  recordContent: { flex: 1 },
  recordClass: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  recordDate: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  activeQRBanner: { borderRadius: 14, padding: 14, borderWidth: 1 },
  activeQRRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  pulsingDot: { width: 20, height: 20, alignItems: "center", justifyContent: "center" },
  dot: { width: 10, height: 10, borderRadius: 5 },
  activeQRTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  activeQRTime: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  navBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 12 },
  navTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  scannerContent: { flex: 1, alignItems: "center", justifyContent: "center", gap: 24, paddingHorizontal: 28 },
  scanFrame: { width: 220, height: 220, alignItems: "center", justifyContent: "center", borderWidth: 2, borderRadius: 16, position: "relative" },
  corner: { position: "absolute", width: 24, height: 24, borderWidth: 3 },
  cornerTL: { top: -2, left: -2, borderBottomWidth: 0, borderRightWidth: 0, borderTopLeftRadius: 6 },
  cornerTR: { top: -2, right: -2, borderBottomWidth: 0, borderLeftWidth: 0, borderTopRightRadius: 6 },
  cornerBL: { bottom: -2, left: -2, borderTopWidth: 0, borderRightWidth: 0, borderBottomLeftRadius: 6 },
  cornerBR: { bottom: -2, right: -2, borderTopWidth: 0, borderLeftWidth: 0, borderBottomRightRadius: 6 },
  cameraIcon: { opacity: 0.3 },
  scanInstruction: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center" },
  simulateScanBtn: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14 },
  simulateScanText: { color: "#ffffff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  qrHint: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 18 },
  successCircle: { width: 120, height: 120, borderRadius: 60, alignItems: "center", justifyContent: "center", marginBottom: 16 },
  successTitle: { fontSize: 24, fontFamily: "Inter_700Bold" },
  successSub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 32 },
  successDetails: { borderRadius: 14, padding: 16, gap: 10, borderWidth: 1, width: "85%", marginTop: 8 },
  detailRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  detailText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  homeButton: { paddingHorizontal: 32, paddingVertical: 14, borderRadius: 14, marginTop: 16 },
  homeButtonText: { color: "#ffffff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  generateContent: { paddingHorizontal: 20, paddingTop: 8, gap: 12, paddingBottom: 40 },
  generateLabel: { fontSize: 13, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 },
  classOption: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, borderRadius: 14, borderWidth: 1 },
  classOptionText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  generateButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, padding: 16, borderRadius: 14, marginTop: 8 },
  generateButtonText: { color: "#ffffff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  qrDisplayContent: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, paddingHorizontal: 28 },
  qrClassName: { fontSize: 22, fontFamily: "Inter_700Bold" },
  qrDate: { fontSize: 14, fontFamily: "Inter_400Regular" },
  qrBox: { padding: 20, borderRadius: 16, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  qrPlaceholder: { alignItems: "center", gap: 12 },
  qrCodeText: { fontSize: 12, fontFamily: "Inter_400Regular", letterSpacing: 2 },
  timerRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  timerText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  endButton: { paddingHorizontal: 28, paddingVertical: 12, borderRadius: 12, borderWidth: 1.5 },
  endButtonText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});

const statStyles = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 10 },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  dateLabel: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: -4 },
  overallRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  overallCount: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  pctBadgeWrap: { alignItems: "flex-end" },
  pctBig: { fontSize: 22, fontFamily: "Inter_700Bold" },
  pctLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: -2 },
  bar: { height: 10, borderRadius: 5, overflow: "hidden" },
  barFill: { height: 10, borderRadius: 5 },
  divider: { height: 1, marginVertical: 2 },
  gradeRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  gradeDot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  gradeName: { fontSize: 12, fontFamily: "Inter_500Medium", width: 64 },
  gradeCount: { fontSize: 11, fontFamily: "Inter_400Regular", width: 36, textAlign: "right" },
  gradeBarBg: { flex: 1, height: 6, borderRadius: 3, overflow: "hidden" },
  gradeBarFill: { height: 6, borderRadius: 3 },
  gradePct: { fontSize: 12, fontFamily: "Inter_700Bold", width: 36, textAlign: "right" },

  riskCard: { borderRadius: 14, borderWidth: 1.5, overflow: "hidden" },
  riskHeader: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#f59e0b50" },
  riskTitle: { fontSize: 14, fontFamily: "Inter_700Bold" },
  riskRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 11 },
  riskAvatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#f59e0b30", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  riskInitials: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#d97706" },
  riskInfo: { flex: 1, gap: 2 },
  riskName: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  riskMeta: { fontSize: 11, fontFamily: "Inter_400Regular" },

  dateScroll: { marginHorizontal: -4 },
  dateChips: { flexDirection: "row", gap: 8, paddingHorizontal: 4, paddingBottom: 2 },
  dateChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: "#e5e7eb" },
  dateChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },

  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 10, maxHeight: "80%", minHeight: 320 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 12 },
  modalHeader: { flexDirection: "row", alignItems: "flex-start", paddingHorizontal: 20, paddingBottom: 12 },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  modalSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  modalSummary: { marginHorizontal: 20, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 9, marginBottom: 12 },
  modalSummaryText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  modalList: { paddingHorizontal: 20 },
  modalEmpty: { textAlign: "center", fontSize: 14, fontFamily: "Inter_400Regular", paddingVertical: 24 },
  modalRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, borderBottomWidth: 1 },
  modalAvatar: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  modalInitials: { fontSize: 13, fontFamily: "Inter_700Bold" },
  modalName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  modalMeta: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 1 },
  modalGrade: { fontSize: 12, fontFamily: "Inter_400Regular" },
  modalMetaDot: { fontSize: 12, fontFamily: "Inter_400Regular" },
  modalPhone: { fontSize: 12, fontFamily: "Inter_500Medium" },
  sectionLabel: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8, marginBottom: 4 },
  sectionLabelText: { fontSize: 12, fontFamily: "Inter_700Bold" },
});
