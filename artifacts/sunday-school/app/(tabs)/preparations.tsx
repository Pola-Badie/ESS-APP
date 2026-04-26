import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppData } from "@/context/AppDataContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import type { Task } from "@/context/AppDataContext";

const STATUS_CONFIG = {
  Pending: { bg: "#f59e0b18", text: "#d97706", icon: "clock" as const },
  Submitted: { bg: "#3b82f618", text: "#2563eb", icon: "upload" as const },
  Reviewed: { bg: "#4caf7a18", text: "#4caf7a", icon: "check-circle" as const },
};

function TaskCard({
  task,
  currentUserId,
  isAdmin,
  onSubmit,
  onReview,
  onViewDetails,
}: {
  task: Task;
  currentUserId: string;
  isAdmin: boolean;
  onSubmit: (id: string) => void;
  onReview: (id: string) => void;
  onViewDetails: (id: string) => void;
}) {
  const colors = useColors();
  const cfg = STATUS_CONFIG[task.status];
  const isAssignedToMe = task.assignedToId === currentUserId;
  const canSubmit = isAssignedToMe && task.status === "Pending";
  const canReview = isAdmin && task.status === "Submitted";
  const isOverdue =
    task.status === "Pending" &&
    new Date(task.dueDate) < new Date() &&
    !isNaN(new Date(task.dueDate).getTime());

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderLeftWidth: 4,
          borderLeftColor: task.status === "Pending"
            ? (isOverdue ? "#ef4444" : colors.primary)
            : task.status === "Submitted"
            ? "#3b82f6"
            : "#4caf7a",
        },
      ]}
    >
      <TouchableOpacity
        style={styles.cardTop}
        onPress={() => onViewDetails(task.id)}
        activeOpacity={0.7}
      >
        <View style={{ flex: 1, gap: 4, minWidth: 0 }}>
          <View style={styles.titleRow}>
            <Text style={[styles.taskTitle, { color: colors.foreground }]}>{task.title}</Text>
            {task.isEdited && (
              <View style={[styles.editedBadge, { backgroundColor: colors.primary + "18" }]}>
                <Text style={[styles.editedBadgeText, { color: colors.primary }]}>Edited</Text>
              </View>
            )}
          </View>
          <View style={styles.metaRow}>
            <Feather name="users" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {task.gradeClass}
            </Text>
            <Text style={[styles.metaDot, { color: colors.border }]}>·</Text>
            <Feather name="user" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              Assigned by {task.assignedByName}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Feather
              name="calendar"
              size={12}
              color={isOverdue ? "#ef4444" : colors.mutedForeground}
            />
            <Text
              style={[
                styles.metaText,
                { color: isOverdue ? "#ef4444" : colors.mutedForeground },
              ]}
            >
              Due {task.dueDate}
              {isOverdue ? " · Overdue" : ""}
            </Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
          <Feather name={cfg.icon} size={11} color={cfg.text} />
          <Text style={[styles.statusText, { color: cfg.text }]}>{task.status}</Text>
        </View>
      </TouchableOpacity>

      <Text style={[styles.description, { color: colors.mutedForeground }]} numberOfLines={2}>
        {task.description}
      </Text>

      {task.submission && (
        <TouchableOpacity
          style={[styles.submissionBox, { backgroundColor: colors.muted, borderColor: colors.border }]}
          onPress={() => onSubmit(task.id)}
          activeOpacity={0.75}
        >
          <View style={styles.submissionHeader}>
            <Feather name="upload" size={13} color={colors.primary} />
            <Text style={[styles.submissionLabel, { color: colors.primary }]}>
              Submitted · {task.submission.submittedAt}
            </Text>
            {task.submission.isEdited && (
              <View style={[styles.editedBadge, { backgroundColor: colors.primary + "18" }]}>
                <Text style={[styles.editedBadgeText, { color: colors.primary }]}>Edited</Text>
              </View>
            )}
            <Feather name="chevron-right" size={13} color={colors.primary} style={{ marginLeft: "auto" }} />
          </View>
          {task.submission.comment ? (
            <Text style={[styles.submissionComment, { color: colors.foreground }]} numberOfLines={2}>
              "{task.submission.comment}"
            </Text>
          ) : null}
          {task.submission.fileNames.length > 0 && (
            <View style={styles.fileList}>
              {task.submission.fileNames.map((f, i) => (
                <View key={i} style={[styles.fileChip, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Feather name="paperclip" size={11} color={colors.mutedForeground} />
                  <Text style={[styles.fileName, { color: colors.foreground }]}>{f}</Text>
                </View>
              ))}
            </View>
          )}
        </TouchableOpacity>
      )}

      {(canSubmit || canReview) && (
        <View style={styles.actions}>
          {canSubmit && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.primary }]}
              onPress={() => onSubmit(task.id)}
            >
              <Feather name="upload" size={14} color="#ffffff" />
              <Text style={styles.actionBtnText}>Submit Work</Text>
            </TouchableOpacity>
          )}
          {canReview && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: "#4caf7a" }]}
              onPress={() => onReview(task.id)}
            >
              <Feather name="check" size={14} color="#ffffff" />
              <Text style={styles.actionBtnText}>Mark Reviewed</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

export default function PreparationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { tasks, markTaskReviewed } = useAppData();
  const [filter, setFilter] = useState<"All" | "Pending" | "Submitted" | "Reviewed">("All");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const isAdmin = user?.role === "admin";
  const myId = user?.id ?? "";

  const visible = isAdmin ? tasks : tasks.filter((t) => t.assignedToId === myId);
  const filtered =
    filter === "All" ? visible : visible.filter((t) => t.status === filter);

  const pendingCount = visible.filter((t) => t.status === "Pending").length;

  function handleReview(id: string) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    markTaskReviewed(id);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <View style={{ gap: 2 }}>
          <Text style={[styles.title, { color: colors.foreground }]}>Tasks</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {isAdmin
              ? `${visible.length} tasks assigned · ${pendingCount} pending`
              : pendingCount > 0
              ? `${pendingCount} task${pendingCount > 1 ? "s" : ""} waiting for submission`
              : "All tasks submitted"}
          </Text>
        </View>
        {isAdmin && (
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/add-preparation")}
          >
            <Feather name="plus" size={20} color="#ffffff" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersRow}
      >
        {(["All", "Pending", "Submitted", "Reviewed"] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[
              styles.filterChip,
              { backgroundColor: colors.muted, borderColor: colors.border },
              filter === f && { backgroundColor: colors.primary, borderColor: colors.primary },
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setFilter(f);
            }}
          >
            <Text
              style={[
                styles.filterText,
                { color: colors.mutedForeground },
                filter === f && { color: "#ffffff" },
              ]}
            >
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        contentContainerStyle={[
          styles.list,
          { paddingBottom: Platform.OS === "web" ? 34 + 84 : 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="clipboard" size={44} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No tasks here</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {isAdmin
                ? "Tap + to assign a new task to a servant."
                : "No tasks assigned to you yet."}
            </Text>
          </View>
        ) : (
          filtered.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              currentUserId={myId}
              isAdmin={isAdmin}
              onSubmit={(id) => router.push({ pathname: "/submit-task", params: { id } })}
              onReview={handleReview}
              onViewDetails={(id) => router.push({ pathname: "/task-detail", params: { id } })}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular" },
  addBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", marginTop: 4 },
  filtersRow: { paddingHorizontal: 20, gap: 8, paddingBottom: 12 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  filterText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  list: { paddingHorizontal: 20, gap: 14 },
  emptyState: { alignItems: "center", gap: 10, paddingTop: 60, paddingHorizontal: 32 },
  emptyTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 10, padding: 14, paddingBottom: 8 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 7, flexWrap: "wrap", marginBottom: 2 },
  taskTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", lineHeight: 20, flexShrink: 1 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  metaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  metaDot: { fontSize: 14, fontFamily: "Inter_400Regular" },
  statusBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 20, alignSelf: "flex-start", flexShrink: 0 },
  statusText: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.4 },
  description: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19, paddingHorizontal: 14, paddingBottom: 12 },
  submissionBox: { margin: 12, marginTop: 0, borderRadius: 10, borderWidth: 1, padding: 12, gap: 8 },
  submissionHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  submissionLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  editedBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  editedBadgeText: { fontSize: 10, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.4 },
  submissionComment: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18, fontStyle: "italic" },
  fileList: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  fileChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1 },
  fileName: { fontSize: 12, fontFamily: "Inter_500Medium" },
  actions: { paddingHorizontal: 14, paddingBottom: 14, paddingTop: 4 },
  actionBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 11, borderRadius: 10 },
  actionBtnText: { color: "#ffffff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
