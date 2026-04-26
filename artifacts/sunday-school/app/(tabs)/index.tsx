import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AnnouncementCard } from "@/components/AnnouncementCard";
import { MeetingCard } from "@/components/MeetingCard";
import { VerseCard } from "@/components/VerseCard";
import { useAppData } from "@/context/AppDataContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import type { Task } from "@/context/AppDataContext";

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
  Pending: { bg: "#f59e0b18", text: "#d97706", icon: "clock" as const },
  Submitted: { bg: "#3b82f618", text: "#2563eb", icon: "upload" as const },
  Reviewed: { bg: "#4caf7a18", text: "#4caf7a", icon: "check-circle" as const },
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function TaskRow({
  task,
  showAssignee = false,
  onPress,
}: {
  task: Task;
  showAssignee?: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  const cfg = STATUS_CONFIG[task.status];
  const isOverdue =
    task.status === "Pending" &&
    new Date(task.dueDate) < new Date() &&
    !isNaN(new Date(task.dueDate).getTime());

  return (
    <TouchableOpacity
      style={[styles.taskRow, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View
        style={[
          styles.taskAccent,
          {
            backgroundColor:
              task.status === "Pending"
                ? isOverdue
                  ? "#ef4444"
                  : colors.primary
                : task.status === "Submitted"
                ? "#3b82f6"
                : "#4caf7a",
          },
        ]}
      />
      <View style={styles.taskRowContent}>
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
          {showAssignee && (
            <>
              <Feather name="user" size={11} color={colors.mutedForeground} />
              <Text style={[styles.taskMetaText, { color: colors.mutedForeground }]}>
                {task.assignedToName}
              </Text>
              <Text style={[styles.metaDot, { color: colors.border }]}>·</Text>
            </>
          )}
          <Feather
            name="calendar"
            size={11}
            color={isOverdue ? "#ef4444" : colors.mutedForeground}
          />
          <Text
            style={[
              styles.taskMetaText,
              { color: isOverdue ? "#ef4444" : colors.mutedForeground },
            ]}
          >
            {isOverdue ? "Overdue · " : "Due "}
            {task.dueDate}
          </Text>
        </View>
      </View>
      <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { announcements, tasks } = useAppData();
  const [refreshing, setRefreshing] = React.useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const isServant = user?.role === "servant";
  const isAdmin = user?.role === "admin";
  const showTasks = isServant || isAdmin;

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const myTasks = isAdmin
    ? tasks.filter((t) => t.status === "Pending" || t.status === "Submitted")
    : tasks.filter((t) => t.assignedToId === user?.id);

  const previewTasks = myTasks.slice(0, 3);

  function onRefresh() {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: topPad + 16,
          paddingBottom: Platform.OS === "web" ? 34 + 84 : 100,
        },
      ]}
      showsVerticalScrollIndicator={false}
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
            {user?.name
              ?.split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase() ?? "U"}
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
            <Text style={[styles.quickActionLabel, { color: colors.foreground }]}>
              {action.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {showTasks && (
        <>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {isAdmin ? "Tasks" : "My Tasks"}
              </Text>
              {myTasks.filter((t) => t.status === "Pending").length > 0 && (
                <View style={[styles.pendingBadge, { backgroundColor: colors.primary }]}>
                  <Text style={styles.pendingBadgeText}>
                    {myTasks.filter((t) => t.status === "Pending").length} pending
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity onPress={() => router.push("/(tabs)/preparations")}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
            </TouchableOpacity>
          </View>

          {isAdmin && (
            <TouchableOpacity
              style={[styles.assignBtn, { backgroundColor: colors.primary }]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push("/add-preparation");
              }}
              activeOpacity={0.85}
            >
              <Feather name="plus-circle" size={18} color="#ffffff" />
              <Text style={styles.assignBtnText}>Assign New Task</Text>
            </TouchableOpacity>
          )}

          {previewTasks.length === 0 ? (
            <View style={[styles.emptyTasks, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="clipboard" size={28} color={colors.mutedForeground} />
              <Text style={[styles.emptyTasksText, { color: colors.mutedForeground }]}>
                {isAdmin ? "No pending or submitted tasks." : "No tasks assigned to you yet."}
              </Text>
            </View>
          ) : (
            <View style={styles.taskList}>
              {previewTasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  showAssignee={isAdmin}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push({ pathname: "/task-detail", params: { id: task.id } });
                  }}
                />
              ))}
              {myTasks.length > 3 && (
                <TouchableOpacity
                  style={[styles.moreTasksBtn, { borderColor: colors.border }]}
                  onPress={() => router.push("/(tabs)/preparations")}
                >
                  <Text style={[styles.moreTasksText, { color: colors.primary }]}>
                    +{myTasks.length - 3} more tasks
                  </Text>
                  <Feather name="arrow-right" size={14} color={colors.primary} />
                </TouchableOpacity>
              )}
            </View>
          )}
        </>
      )}

      <View style={styles.sectionHeader}>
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  dateText: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 2 },
  greeting: { fontSize: 24, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#ffffff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  seeAll: { fontSize: 13, fontFamily: "Inter_500Medium" },
  pendingBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
  },
  pendingBadgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: "#ffffff" },
  quickActionsRow: { flexDirection: "row", gap: 10 },
  quickAction: {
    flex: 1,
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  quickActionLabel: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center" },
  assignBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    paddingVertical: 13,
    borderRadius: 14,
  },
  assignBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#ffffff" },
  taskList: { gap: 10 },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  taskAccent: { width: 4, alignSelf: "stretch" },
  taskRowContent: { flex: 1, paddingVertical: 12, paddingHorizontal: 12, gap: 5 },
  taskRowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  taskRowTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
    lineHeight: 19,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusPillText: { fontSize: 10, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.3 },
  taskRowMeta: { flexDirection: "row", alignItems: "center", gap: 5 },
  taskMetaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  metaDot: { fontSize: 13 },
  moreTasksBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  moreTasksText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  emptyTasks: {
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 24,
    borderRadius: 14,
    borderWidth: 1,
  },
  emptyTasksText: { fontSize: 13, fontFamily: "Inter_400Regular" },
});
