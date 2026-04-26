import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AnnouncementCard } from "@/components/AnnouncementCard";
import { MeetingCard } from "@/components/MeetingCard";
import { VerseCard } from "@/components/VerseCard";
import { useAppData } from "@/context/AppDataContext";
import { ALL_SERVANTS, useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import type { AttendanceRecord, Task } from "@/context/AppDataContext";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const YEARS = [2026, 2027, 2028];

const ITEM_H = 44;

function PickerCol({
  items,
  selected,
  onSelect,
  getLabel,
}: {
  items: (string | number)[];
  selected: string | number;
  onSelect: (v: string | number) => void;
  getLabel: (v: string | number) => string;
}) {
  const colors = useColors();
  return (
    <ScrollView
      style={dpStyles.col}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
    >
      {items.map((item) => {
        const sel = item === selected;
        return (
          <TouchableOpacity
            key={String(item)}
            style={[
              dpStyles.colItem,
              { height: ITEM_H },
              sel && { backgroundColor: colors.primary + "20" },
            ]}
            onPress={() => {
              Haptics.selectionAsync();
              onSelect(item);
            }}
          >
            <Text
              style={[
                dpStyles.colItemText,
                { color: sel ? colors.primary : colors.foreground },
                sel && { fontFamily: "Inter_700Bold" },
              ]}
            >
              {getLabel(item)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

function DatePickerModal({
  visible,
  initial,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  initial: { month: number; day: number; year: number };
  onClose: () => void;
  onConfirm: (month: number, day: number, year: number) => void;
}) {
  const colors = useColors();
  const [month, setMonth] = useState(initial.month);
  const [day, setDay] = useState(initial.day);
  const [year, setYear] = useState(initial.year);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={dpStyles.overlay} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity style={[dpStyles.sheet, { backgroundColor: colors.card }]} activeOpacity={1}>
          <View style={[dpStyles.handle, { backgroundColor: colors.border }]} />
          <Text style={[dpStyles.title, { color: colors.foreground }]}>Select Due Date</Text>

          <View style={[dpStyles.pickerRow, { borderColor: colors.border }]}>
            <PickerCol
              items={MONTHS}
              selected={MONTHS[month]}
              onSelect={(m) => setMonth(MONTHS.indexOf(m as string))}
              getLabel={(m) => (m as string).slice(0, 3)}
            />
            <View style={[dpStyles.colDivider, { backgroundColor: colors.border }]} />
            <PickerCol
              items={DAYS}
              selected={day}
              onSelect={(d) => setDay(d as number)}
              getLabel={(d) => String(d)}
            />
            <View style={[dpStyles.colDivider, { backgroundColor: colors.border }]} />
            <PickerCol
              items={YEARS}
              selected={year}
              onSelect={(y) => setYear(y as number)}
              getLabel={(y) => String(y)}
            />
          </View>

          <View style={dpStyles.btnRow}>
            <TouchableOpacity
              style={[dpStyles.cancelBtn, { borderColor: colors.border }]}
              onPress={onClose}
            >
              <Text style={[dpStyles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[dpStyles.confirmBtn, { backgroundColor: colors.primary }]}
              onPress={() => {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                onConfirm(month, day, year);
              }}
            >
              <Text style={dpStyles.confirmText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const dpStyles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.35)" },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36, gap: 16 },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 4 },
  title: { fontSize: 16, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  pickerRow: { flexDirection: "row", borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  col: { flex: 1 },
  colDivider: { width: 1 },
  colItem: { alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  colItemText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  btnRow: { flexDirection: "row", gap: 12, marginTop: 4 },
  cancelBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, borderWidth: 1, alignItems: "center" },
  cancelText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  confirmBtn: { flex: 2, paddingVertical: 13, borderRadius: 12, alignItems: "center" },
  confirmText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#ffffff" },
});

const STUDENT_QUICK_ACTIONS = [
  { icon: "camera" as const, label: "Attendance", route: "/(tabs)/attendance" as const },
  { icon: "book-open" as const, label: "Bible", route: "/(tabs)/bible" as const },
  { icon: "bell" as const, label: "News", route: "/(tabs)/announcements" as const },
  { icon: "map" as const, label: "Trips", route: "/(tabs)/trips" as const },
];

const SERVANT_QUICK_ACTIONS = [
  { icon: "camera" as const, label: "Attendance", route: "/(tabs)/attendance" as const },
  { icon: "clipboard" as const, label: "Prep", route: "/(tabs)/preparations" as const },
  { icon: "bell" as const, label: "News", route: "/(tabs)/announcements" as const },
  { icon: "book-open" as const, label: "Bible", route: "/(tabs)/bible" as const },
];

const STATUS_CONFIG = {
  Pending:   { bg: "#f59e0b18", text: "#d97706", icon: "clock" as const },
  Submitted: { bg: "#3b82f618", text: "#2563eb", icon: "upload" as const },
  Reviewed:  { bg: "#4caf7a18", text: "#4caf7a", icon: "check-circle" as const },
};

const ACCENT_COLORS = {
  Pending:   "#d97706",
  Submitted: "#2563eb",
  Reviewed:  "#4caf7a",
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function SubmissionCard({ task, onPress }: { task: Task; onPress: () => void }) {
  const colors = useColors();
  const cfg = STATUS_CONFIG[task.status];
  const accent = ACCENT_COLORS[task.status];

  return (
    <TouchableOpacity
      style={[styles.subCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.78}
    >
      <View style={[styles.subAccent, { backgroundColor: accent }]} />
      <View style={styles.subBody}>
        <View style={styles.subTop}>
          <View style={[styles.avatarBubble, { backgroundColor: colors.muted }]}>
            <Text style={[styles.avatarInitials, { color: colors.primary }]}>
              {initials(task.assignedToName)}
            </Text>
          </View>
          <View style={styles.subMeta}>
            <Text style={[styles.subName, { color: colors.foreground }]}>{task.assignedToName}</Text>
            <View style={styles.subMetaRow}>
              <Feather name="calendar" size={11} color={colors.mutedForeground} />
              <Text style={[styles.subMetaText, { color: colors.mutedForeground }]}>Due {task.dueDate}</Text>
              <Text style={[styles.dot, { color: colors.border }]}>·</Text>
              <Text style={[styles.subMetaText, { color: colors.mutedForeground }]}>{task.gradeClass}</Text>
            </View>
          </View>
          <View style={[styles.statusPill, { backgroundColor: cfg.bg }]}>
            <Feather name={cfg.icon} size={10} color={cfg.text} />
            <Text style={[styles.statusPillText, { color: cfg.text }]}>{task.status}</Text>
          </View>
        </View>
        <Text style={[styles.subTitle, { color: colors.foreground }]} numberOfLines={2}>
          {task.title}
        </Text>
        {task.submission?.comment ? (
          <View style={[styles.commentBubble, { backgroundColor: colors.muted }]}>
            <Feather name="message-square" size={11} color={colors.mutedForeground} />
            <Text style={[styles.commentText, { color: colors.mutedForeground }]} numberOfLines={2}>
              {task.submission.comment}
            </Text>
          </View>
        ) : (
          <Text style={[styles.noSubmission, { color: colors.mutedForeground }]}>
            No submission yet
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

function TaskRow({ task, onPress }: { task: Task; onPress: () => void }) {
  const colors = useColors();
  const cfg = STATUS_CONFIG[task.status];
  const accent = ACCENT_COLORS[task.status];

  return (
    <TouchableOpacity
      style={[styles.taskRowCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.78}
    >
      <View style={[styles.taskRowAccent, { backgroundColor: accent }]} />
      <View style={styles.taskRowInner}>
        <View style={styles.taskRowTop}>
          <Text style={[styles.taskRowTitle, { color: colors.foreground }]} numberOfLines={1}>
            {task.title}
          </Text>
          <View style={[styles.statusPill, { backgroundColor: cfg.bg }]}>
            <Feather name={cfg.icon} size={10} color={cfg.text} />
            <Text style={[styles.statusPillText, { color: cfg.text }]}>{task.status}</Text>
          </View>
        </View>
        <View style={styles.taskRowMeta}>
          <Feather name="user" size={11} color={colors.mutedForeground} />
          <Text style={[styles.subMetaText, { color: colors.mutedForeground }]}>{task.assignedToName}</Text>
          <Text style={[styles.dot, { color: colors.border }]}>·</Text>
          <Feather name="calendar" size={11} color={colors.mutedForeground} />
          <Text style={[styles.subMetaText, { color: colors.mutedForeground }]}>Due {task.dueDate}</Text>
        </View>
      </View>
      <Feather name="chevron-right" size={15} color={colors.mutedForeground} style={{ marginRight: 12 }} />
    </TouchableOpacity>
  );
}

const GRADE_COLORS: Record<string, string> = {
  "Grade 10": "#3b82f6",
  "Grade 11": "#8b5cf6",
  "Grade 12": "#7a4a2a",
};

type AttendanceSession = {
  date: string;
  className: string;
  students: { userId: string; userName: string }[];
  timestamp: number;
};

function groupSessions(records: AttendanceRecord[]): AttendanceSession[] {
  const map = new Map<string, AttendanceSession>();
  for (const r of records) {
    const key = `${r.date}||${r.className}`;
    if (!map.has(key)) {
      map.set(key, { date: r.date, className: r.className, students: [], timestamp: r.timestamp });
    }
    map.get(key)!.students.push({ userId: r.userId, userName: r.userName });
  }
  return Array.from(map.values()).sort((a, b) => b.timestamp - a.timestamp);
}

function AttendanceSessionCard({ session }: { session: AttendanceSession }) {
  const colors = useColors();
  const gradeColor = GRADE_COLORS[session.className] ?? colors.primary;
  const shown = session.students.slice(0, 6);
  const overflow = session.students.length - shown.length;
  return (
    <View style={[attStyles.sessionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[attStyles.sessionAccent, { backgroundColor: gradeColor }]} />
      <View style={attStyles.sessionBody}>
        <View style={attStyles.sessionTop}>
          <View style={[attStyles.gradePill, { backgroundColor: gradeColor + "18" }]}>
            <Text style={[attStyles.gradePillText, { color: gradeColor }]}>{session.className}</Text>
          </View>
          <View style={attStyles.sessionCountRow}>
            <Feather name="users" size={12} color={colors.mutedForeground} />
            <Text style={[attStyles.sessionCount, { color: colors.mutedForeground }]}>
              {session.students.length} present
            </Text>
          </View>
        </View>
        <Text style={[attStyles.sessionDate, { color: colors.mutedForeground }]}>{session.date}</Text>
        <View style={attStyles.bubblesRow}>
          {shown.map((s) => (
            <View key={s.userId} style={[attStyles.bubble, { backgroundColor: gradeColor + "20" }]}>
              <Text style={[attStyles.bubbleText, { color: gradeColor }]}>
                {s.userName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
              </Text>
            </View>
          ))}
          {overflow > 0 && (
            <View style={[attStyles.bubble, { backgroundColor: colors.muted }]}>
              <Text style={[attStyles.bubbleText, { color: colors.mutedForeground }]}>+{overflow}</Text>
            </View>
          )}
        </View>
        <View style={attStyles.namesWrap}>
          {shown.map((s, i) => (
            <Text key={s.userId} style={[attStyles.studentName, { color: colors.foreground }]}>
              {s.userName}{i < shown.length - 1 || overflow > 0 ? "," : ""}
            </Text>
          ))}
          {overflow > 0 && (
            <Text style={[attStyles.studentName, { color: colors.mutedForeground }]}>+{overflow} more</Text>
          )}
        </View>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { announcements, tasks, addTask, attendanceRecords } = useAppData();
  const [refreshing, setRefreshing] = React.useState(false);

  const isAdmin = user?.role === "admin";
  const isServant = user?.role === "servant";
  const showTaskSection = isAdmin || isServant;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric",
  });

  const now = new Date();
  const [assignedToId, setAssignedToId] = useState(ALL_SERVANTS[0]?.id ?? "");
  const [topic, setTopic] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickerMonth, setPickerMonth] = useState(now.getMonth());
  const [pickerDay, setPickerDay] = useState(now.getDate() + 7 > 28 ? 28 : now.getDate() + 7);
  const [pickerYear, setPickerYear] = useState(now.getFullYear());
  const [dateConfirmed, setDateConfirmed] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const [attGradeFilter, setAttGradeFilter] = useState<"All" | "Grade 10" | "Grade 11" | "Grade 12">("All");
  const allSessions = groupSessions(attendanceRecords);
  const filteredSessions = attGradeFilter === "All"
    ? allSessions
    : allSessions.filter((s) => s.className === attGradeFilter);
  const shownSessions = filteredSessions.slice(0, 6);

  const formattedDate = dateConfirmed
    ? `${MONTHS[pickerMonth]} ${pickerDay}, ${pickerYear}`
    : "";

  const canAssign = topic.trim().length > 0 && dateConfirmed;

  function handleQuickAssign() {
    if (!canAssign || !user) return;
    const servant = ALL_SERVANTS.find((s) => s.id === assignedToId)!;
    setAssigning(true);
    addTask({
      title: topic.trim(),
      description: topic.trim(),
      gradeClass: "All Grades",
      dueDate: formattedDate,
      assignedToId: servant.id,
      assignedToName: servant.name,
      assignedById: user.id,
      assignedByName: user.name,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTopic("");
    setDateConfirmed(false);
    setAssigning(false);
  }

  function onRefresh() {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }

  const myTasks = tasks.filter((t) => t.assignedToId === user?.id);
  const myPreparations = myTasks.filter((t) => t.submission);
  const myPendingTasks = myTasks.filter((t) => t.status === "Pending");

  const allTasksSorted = [...tasks].sort((a, b) => {
    const order = { Pending: 0, Submitted: 1, Reviewed: 2 };
    return order[a.status] - order[b.status];
  });
  const allPreparations = tasks.filter((t) => t.submission);

  const adminPendingCount = allTasksSorted.filter((t) => t.status === "Pending").length;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 34 + 84 : 100 },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
      }
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.dateText, { color: colors.mutedForeground }]}>{today}</Text>
          <Text style={[styles.greeting, { color: colors.foreground }]}>
            {getGreeting()}, {user?.name?.split(" ")[0] ?? "Friend"}
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {user?.grade ? `${user.grade} – ` : ""}{user?.church}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.avatarCircle, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/(tabs)/profile")}
        >
          <Text style={styles.avatarText}>
            {initials(user?.name ?? "U")}
          </Text>
        </TouchableOpacity>
      </View>

      <VerseCard />
      <MeetingCard />

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Actions</Text>
      </View>
      <View style={styles.quickActionsRow}>
        {(user?.role === "student" ? STUDENT_QUICK_ACTIONS : SERVANT_QUICK_ACTIONS).map((action) => (
          <TouchableOpacity
            key={action.label}
            style={[styles.quickAction, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push(action.route);
            }}
            testID={`quick-action-${action.label}`}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: colors.muted }]}>
              <Feather name={action.icon} size={20} color={colors.primary} />
            </View>
            <Text style={[styles.quickActionLabel, { color: colors.foreground }]}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {showTaskSection && (
        <>
          {/* ── TASKS section ─────────────────────────────── */}
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {isServant ? "My Tasks" : "Tasks"}
              </Text>
              {isAdmin && adminPendingCount > 0 && (
                <View style={[styles.countPill, { backgroundColor: colors.primary + "18" }]}>
                  <Text style={[styles.countPillText, { color: colors.primary }]}>
                    {adminPendingCount} pending
                  </Text>
                </View>
              )}
              {isServant && myPendingTasks.length > 0 && (
                <View style={[styles.countPill, { backgroundColor: colors.primary + "18" }]}>
                  <Text style={[styles.countPillText, { color: colors.primary }]}>
                    {myPendingTasks.length} pending
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity onPress={() => router.push("/(tabs)/preparations")}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
            </TouchableOpacity>
          </View>

          {/* Admin: inline assign form */}
          {isAdmin && (
            <View style={[styles.assignCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.assignCardHeader}>
                <Feather name="plus-circle" size={16} color={colors.primary} />
                <Text style={[styles.assignCardTitle, { color: colors.foreground }]}>Assign Task</Text>
              </View>

              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Assign To</Text>
              <View style={styles.servantRow}>
                {ALL_SERVANTS.map((s) => {
                  const selected = assignedToId === s.id;
                  return (
                    <TouchableOpacity
                      key={s.id}
                      style={[
                        styles.servantChip,
                        {
                          backgroundColor: selected ? colors.primary : colors.muted,
                          borderColor: selected ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setAssignedToId(s.id);
                      }}
                      activeOpacity={0.8}
                    >
                      <View style={[styles.chipAvatar, { backgroundColor: selected ? "rgba(255,255,255,0.25)" : colors.secondary + "30" }]}>
                        <Text style={[styles.chipAvatarText, { color: selected ? "#ffffff" : colors.primary }]}>
                          {initials(s.name)}
                        </Text>
                      </View>
                      <Text style={[styles.chipName, { color: selected ? "#ffffff" : colors.foreground }]}>
                        {s.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Topic / Title</Text>
              <TextInput
                style={[styles.assignInput, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
                value={topic}
                onChangeText={setTopic}
                placeholder="e.g. Prepare Sunday Lesson — The Beatitudes"
                placeholderTextColor={colors.mutedForeground}
                maxLength={100}
                returnKeyType="next"
              />

              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Due Date</Text>
              <TouchableOpacity
                style={[
                  styles.datePicker,
                  {
                    backgroundColor: colors.muted,
                    borderColor: dateConfirmed ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setShowDatePicker(true)}
                activeOpacity={0.8}
              >
                <Feather
                  name="calendar"
                  size={16}
                  color={dateConfirmed ? colors.primary : colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.datePickerText,
                    { color: dateConfirmed ? colors.foreground : colors.mutedForeground },
                  ]}
                >
                  {dateConfirmed ? formattedDate : "Tap to select a date"}
                </Text>
                {dateConfirmed && (
                  <Feather name="check-circle" size={15} color={colors.primary} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.assignBtn, { backgroundColor: canAssign ? colors.primary : colors.muted }]}
                onPress={handleQuickAssign}
                disabled={!canAssign || assigning}
                activeOpacity={0.85}
              >
                <Feather name="send" size={16} color={canAssign ? "#ffffff" : colors.mutedForeground} />
                <Text style={[styles.assignBtnText, { color: canAssign ? "#ffffff" : colors.mutedForeground }]}>
                  Assign Task
                </Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => router.push("/add-preparation")} style={styles.fullFormLink}>
                <Text style={[styles.fullFormLinkText, { color: colors.primary }]}>
                  Need more options? Use the full form →
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <DatePickerModal
            visible={showDatePicker}
            initial={{ month: pickerMonth, day: pickerDay, year: pickerYear }}
            onClose={() => setShowDatePicker(false)}
            onConfirm={(m, d, y) => {
              setPickerMonth(m);
              setPickerDay(d);
              setPickerYear(y);
              setDateConfirmed(true);
              setShowDatePicker(false);
            }}
          />

          {/* Admin: all tasks list (what's assigned & to whom) */}
          {isAdmin && (
            <View style={styles.subList}>
              {allTasksSorted.length === 0 ? (
                <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Feather name="clipboard" size={26} color={colors.mutedForeground} />
                  <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No tasks yet.</Text>
                </View>
              ) : (
                allTasksSorted.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      router.push({ pathname: "/task-detail", params: { id: task.id } });
                    }}
                  />
                ))
              )}
            </View>
          )}

          {/* Servant: tasks assigned to ME */}
          {isServant && (
            <View style={styles.subList}>
              {myTasks.length === 0 ? (
                <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Feather name="inbox" size={26} color={colors.mutedForeground} />
                  <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No tasks assigned to you.</Text>
                </View>
              ) : (
                myTasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      router.push({ pathname: "/submit-task", params: { id: task.id } });
                    }}
                  />
                ))
              )}
            </View>
          )}

          {/* ── PREPARATIONS section ───────────────────────── */}
          <View style={[styles.sectionHeader, { marginTop: 8 }]}>
            <View style={styles.sectionTitleRow}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {isServant ? "My Preparations" : "Preparations"}
              </Text>
              {isAdmin && allPreparations.length > 0 && (
                <View style={[styles.countPill, { backgroundColor: "#3b82f618" }]}>
                  <Text style={[styles.countPillText, { color: "#2563eb" }]}>
                    {allPreparations.length} submitted
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity onPress={() => router.push("/(tabs)/preparations")}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
            </TouchableOpacity>
          </View>

          {/* Admin: all preparations from all servants */}
          {isAdmin && (
            <View style={styles.subList}>
              {allPreparations.length === 0 ? (
                <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Feather name="file-text" size={26} color={colors.mutedForeground} />
                  <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No preparations submitted yet.</Text>
                </View>
              ) : (
                allPreparations.map((task) => (
                  <SubmissionCard
                    key={task.id}
                    task={task}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      router.push({ pathname: "/task-detail", params: { id: task.id } });
                    }}
                  />
                ))
              )}
            </View>
          )}

          {/* Servant: MY preparation submissions */}
          {isServant && (
            <View style={styles.subList}>
              {myPreparations.length === 0 ? (
                <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Feather name="file-text" size={26} color={colors.mutedForeground} />
                  <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>You haven't submitted any preparations yet.</Text>
                </View>
              ) : (
                myPreparations.map((task) => (
                  <SubmissionCard
                    key={task.id}
                    task={task}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      router.push({ pathname: "/submit-task", params: { id: task.id } });
                    }}
                  />
                ))
              )}
            </View>
          )}
        </>
      )}

      {isAdmin && (
        <>
          <View style={[styles.sectionHeader, { marginTop: 8 }]}>
            <View style={styles.sectionTitleRow}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Attendance History</Text>
              {allSessions.length > 0 && (
                <View style={[styles.countPill, { backgroundColor: colors.primary + "18" }]}>
                  <Text style={[styles.countPillText, { color: colors.primary }]}>
                    {allSessions.length} sessions
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity onPress={() => router.push("/(tabs)/attendance")}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>QR</Text>
            </TouchableOpacity>
          </View>

          <View style={attStyles.gradeFilterRow}>
            {(["All", "Grade 10", "Grade 11", "Grade 12"] as const).map((g) => {
              const active = attGradeFilter === g;
              const gradeCol = g === "All" ? colors.primary : GRADE_COLORS[g];
              return (
                <TouchableOpacity
                  key={g}
                  style={[
                    attStyles.gradeChip,
                    { borderColor: active ? gradeCol : colors.border },
                    active && { backgroundColor: gradeCol },
                  ]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setAttGradeFilter(g);
                  }}
                >
                  <Text style={[attStyles.gradeChipText, { color: active ? "#fff" : colors.mutedForeground }]}>
                    {g}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {shownSessions.length === 0 ? (
            <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="calendar" size={26} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No attendance records yet.</Text>
            </View>
          ) : (
            <View style={attStyles.sessionList}>
              {shownSessions.map((session, i) => (
                <AttendanceSessionCard key={`${session.date}-${session.className}-${i}`} session={session} />
              ))}
            </View>
          )}
        </>
      )}

      <View style={[styles.sectionHeader, { marginTop: isAdmin ? 8 : 4 }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Announcements</Text>
        <TouchableOpacity onPress={() => router.push("/(tabs)/announcements")}>
          <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
        </TouchableOpacity>
      </View>
      {announcements.slice(0, 2).map((a) => (
        <AnnouncementCard
          key={a.id}
          announcement={a}
          onPress={() => router.push({ pathname: "/announcement/[id]", params: { id: a.id } })}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 14 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 },
  dateText: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 2 },
  greeting: { fontSize: 24, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  avatarCircle: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#ffffff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap", flex: 1 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  countBadges: { flexDirection: "row", gap: 6 },
  countPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  countPillText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  seeAll: { fontSize: 13, fontFamily: "Inter_500Medium" },
  quickActionsRow: { flexDirection: "row", gap: 10 },
  quickAction: { flex: 1, alignItems: "center", gap: 8, paddingVertical: 14, borderRadius: 14, borderWidth: 1 },
  quickActionIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  quickActionLabel: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center" },

  assignCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  assignCardHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 2 },
  assignCardTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginTop: 2 },
  servantRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  servantChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  chipAvatar: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  chipAvatarText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  chipName: { fontSize: 13, fontFamily: "Inter_500Medium" },
  assignInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  assignBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 2,
  },
  assignBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  fullFormLink: { alignItems: "center", paddingTop: 2 },
  fullFormLinkText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  datePicker: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 13,
  },
  datePickerText: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },

  allSubmissionsLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginTop: 4,
  },

  subList: { gap: 10 },
  subCard: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  subAccent: { width: 4, alignSelf: "stretch" },
  subBody: { flex: 1, paddingVertical: 12, paddingHorizontal: 12, gap: 7 },
  subTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatarBubble: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  avatarInitials: { fontSize: 12, fontFamily: "Inter_700Bold" },
  subMeta: { flex: 1, minWidth: 0 },
  subName: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  subMetaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  subMetaText: { fontSize: 11, fontFamily: "Inter_400Regular" },
  dot: { fontSize: 12 },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
    flexShrink: 0,
  },
  statusPillText: { fontSize: 9, fontFamily: "Inter_700Bold", textTransform: "uppercase", letterSpacing: 0.3 },
  subTitle: { fontSize: 13, fontFamily: "Inter_500Medium", lineHeight: 18 },
  commentBubble: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    padding: 8,
    borderRadius: 8,
  },
  commentText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 16 },
  noSubmission: { fontSize: 12, fontFamily: "Inter_400Regular", fontStyle: "italic" },

  emptyBox: {
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 28,
    borderRadius: 14,
    borderWidth: 1,
  },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular" },

  taskRowCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  taskRowAccent: { width: 4, alignSelf: "stretch" },
  taskRowInner: { flex: 1, paddingVertical: 12, paddingHorizontal: 12, gap: 5 },
  taskRowTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  taskRowTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", flex: 1, lineHeight: 18, minWidth: 0 },
  taskRowMeta: { flexDirection: "row", alignItems: "center", gap: 5 },
});

const attStyles = StyleSheet.create({
  gradeFilterRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 4 },
  gradeChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  gradeChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },

  sessionList: { gap: 10 },
  sessionCard: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  sessionAccent: { width: 4, alignSelf: "stretch" },
  sessionBody: { flex: 1, padding: 12, gap: 6 },
  sessionTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  gradePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  gradePillText: { fontSize: 11, fontFamily: "Inter_700Bold", textTransform: "uppercase", letterSpacing: 0.3 },
  sessionCountRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  sessionCount: { fontSize: 11, fontFamily: "Inter_500Medium" },
  sessionDate: { fontSize: 11, fontFamily: "Inter_400Regular" },
  bubblesRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 2 },
  bubble: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  bubbleText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  namesWrap: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
  studentName: { fontSize: 11, fontFamily: "Inter_400Regular" },
});
