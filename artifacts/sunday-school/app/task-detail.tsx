import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppData } from "@/context/AppDataContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

const CLASSES = ["Grade 10", "Grade 11", "Grade 12", "Grade 10-12", "All Grades"];

const MOCK_SERVANTS = [{ id: "2", name: "Mark Girgis" }];

const STATUS_CONFIG = {
  Pending: { bg: "#f59e0b18", text: "#d97706", icon: "clock" as const, label: "Pending" },
  Submitted: { bg: "#3b82f618", text: "#2563eb", icon: "upload" as const, label: "Submitted" },
  Reviewed: { bg: "#4caf7a18", text: "#4caf7a", icon: "check-circle" as const, label: "Reviewed" },
};

export default function TaskDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tasks, editTask, deleteTask } = useAppData();
  const { user } = useAuth();

  const task = tasks.find((t) => t.id === id);
  const isAdmin = user?.role === "admin";

  const [editMode, setEditMode] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [gradeClass, setGradeClass] = useState("Grade 10-12");
  const [dueDate, setDueDate] = useState("");
  const [assignedToId, setAssignedToId] = useState(MOCK_SERVANTS[0].id);
  const [saving, setSaving] = useState(false);

  if (!task) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>Task not found.</Text>
      </View>
    );
  }

  const statusCfg = STATUS_CONFIG[task.status];

  function enterEditMode() {
    setTitle(task.title);
    setDescription(task.description);
    setGradeClass(task.gradeClass);
    setDueDate(task.dueDate);
    setAssignedToId(task.assignedToId);
    setEditMode(true);
  }

  function cancelEdit() {
    setEditMode(false);
  }

  async function handleSave() {
    if (!title.trim() || !description.trim() || !dueDate.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaving(true);
    const assignedTo = MOCK_SERVANTS.find((s) => s.id === assignedToId)!;
    editTask(task.id, {
      title: title.trim(),
      description: description.trim(),
      gradeClass,
      dueDate: dueDate.trim(),
      assignedToId,
      assignedToName: assignedTo.name,
    });
    setTimeout(() => {
      setSaving(false);
      setEditMode(false);
    }, 350);
  }

  function handleDelete() {
    if (Platform.OS === "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      deleteTask(task.id);
      router.back();
    } else {
      Alert.alert(
        "Delete Task",
        "Are you sure you want to delete this task? This cannot be undone.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: () => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              deleteTask(task.id);
              router.back();
            },
          },
        ]
      );
    }
  }

  const canSave = title.trim() && description.trim() && dueDate.trim();
  const headerTitle = editMode ? "Edit Task" : "Task Details";

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View
        style={[
          styles.header,
          {
            paddingTop: Platform.OS === "web" ? 20 : insets.top + 8,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity
          onPress={editMode ? cancelEdit : () => router.back()}
          style={styles.closeBtn}
        >
          <Feather
            name={editMode ? "arrow-left" : "x"}
            size={22}
            color={colors.foreground}
          />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          {headerTitle}
        </Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {!editMode && (
          <View
            style={[
              styles.statusRow,
              { backgroundColor: statusCfg.bg, borderColor: statusCfg.text + "44" },
            ]}
          >
            <Feather name={statusCfg.icon} size={15} color={statusCfg.text} />
            <Text style={[styles.statusText, { color: statusCfg.text }]}>
              {task.status === "Reviewed"
                ? "Reviewed by admin"
                : task.status === "Submitted"
                ? "Submission received — awaiting review"
                : "Awaiting submission from servant"}
            </Text>
            {task.isEdited && (
              <View style={[styles.editedBadge, { backgroundColor: colors.primary + "20" }]}>
                <Text style={[styles.editedText, { color: colors.primary }]}>Edited</Text>
              </View>
            )}
          </View>
        )}

        {editMode ? (
          <>
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>Assign To</Text>
              <View style={styles.servantRow}>
                {MOCK_SERVANTS.map((s) => (
                  <TouchableOpacity
                    key={s.id}
                    style={[
                      styles.servantChip,
                      { backgroundColor: colors.muted, borderColor: colors.border },
                      assignedToId === s.id && {
                        backgroundColor: colors.primary,
                        borderColor: colors.primary,
                      },
                    ]}
                    onPress={() => setAssignedToId(s.id)}
                  >
                    <View
                      style={[
                        styles.chipAvatar,
                        {
                          backgroundColor:
                            assignedToId === s.id
                              ? "rgba(255,255,255,0.3)"
                              : colors.primary + "20",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipAvatarText,
                          {
                            color:
                              assignedToId === s.id ? "#ffffff" : colors.primary,
                          },
                        ]}
                      >
                        {s.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.servantChipText,
                        {
                          color:
                            assignedToId === s.id
                              ? "#ffffff"
                              : colors.foreground,
                        },
                      ]}
                    >
                      {s.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>Class</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.classRow}
              >
                {CLASSES.map((cls) => (
                  <TouchableOpacity
                    key={cls}
                    style={[
                      styles.classChip,
                      { backgroundColor: colors.muted, borderColor: colors.border },
                      gradeClass === cls && {
                        backgroundColor: colors.primary,
                        borderColor: colors.primary,
                      },
                    ]}
                    onPress={() => setGradeClass(cls)}
                  >
                    <Text
                      style={[
                        styles.classChipText,
                        {
                          color:
                            gradeClass === cls ? "#ffffff" : colors.mutedForeground,
                        },
                      ]}
                    >
                      {cls}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>
                Task Title <Text style={{ color: "#c0392b" }}>*</Text>
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    color: colors.foreground,
                  },
                ]}
                value={title}
                onChangeText={setTitle}
                placeholder="Task title"
                placeholderTextColor={colors.mutedForeground}
                maxLength={100}
                autoFocus
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>
                Instructions <Text style={{ color: "#c0392b" }}>*</Text>
              </Text>
              <TextInput
                style={[
                  styles.textArea,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    color: colors.foreground,
                  },
                ]}
                value={description}
                onChangeText={setDescription}
                placeholder="Describe the task..."
                placeholderTextColor={colors.mutedForeground}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
                maxLength={500}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>
                Due Date <Text style={{ color: "#c0392b" }}>*</Text>
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    color: colors.foreground,
                  },
                ]}
                value={dueDate}
                onChangeText={setDueDate}
                placeholder="e.g. May 10, 2026"
                placeholderTextColor={colors.mutedForeground}
                maxLength={30}
              />
            </View>
          </>
        ) : (
          <>
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: colors.foreground }]}>
                {task.title}
              </Text>
              <View style={styles.metaGrid}>
                <View style={styles.metaItem}>
                  <Feather name="user" size={13} color={colors.mutedForeground} />
                  <Text style={[styles.metaValue, { color: colors.mutedForeground }]}>
                    Assigned to {task.assignedToName}
                  </Text>
                </View>
                <View style={styles.metaItem}>
                  <Feather name="users" size={13} color={colors.mutedForeground} />
                  <Text style={[styles.metaValue, { color: colors.mutedForeground }]}>
                    {task.gradeClass}
                  </Text>
                </View>
                <View style={styles.metaItem}>
                  <Feather name="calendar" size={13} color={colors.mutedForeground} />
                  <Text style={[styles.metaValue, { color: colors.mutedForeground }]}>
                    Due {task.dueDate}
                  </Text>
                </View>
                <View style={styles.metaItem}>
                  <Feather name="user-check" size={13} color={colors.mutedForeground} />
                  <Text style={[styles.metaValue, { color: colors.mutedForeground }]}>
                    Assigned by {task.assignedByName}
                  </Text>
                </View>
                <View style={styles.metaItem}>
                  <Feather name="clock" size={13} color={colors.mutedForeground} />
                  <Text style={[styles.metaValue, { color: colors.mutedForeground }]}>
                    Created {task.createdAt}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: colors.foreground }]}>
                Instructions
              </Text>
              <View
                style={[
                  styles.descBox,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.descText, { color: colors.foreground }]}>
                  {task.description}
                </Text>
              </View>
            </View>

            {task.submission && (
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: colors.foreground }]}>
                  Submission
                </Text>
                <TouchableOpacity
                  style={[
                    styles.submissionBox,
                    { backgroundColor: colors.muted, borderColor: colors.border },
                  ]}
                  onPress={() =>
                    router.push({ pathname: "/submit-task", params: { id: task.id } })
                  }
                  activeOpacity={0.75}
                >
                  <View style={styles.submissionHeader}>
                    <Feather name="upload" size={13} color={colors.primary} />
                    <Text style={[styles.submissionLabel, { color: colors.primary }]}>
                      Submitted · {task.submission.submittedAt}
                    </Text>
                    {task.submission.isEdited && (
                      <View
                        style={[
                          styles.editedBadge,
                          { backgroundColor: colors.primary + "18" },
                        ]}
                      >
                        <Text
                          style={[styles.editedText, { color: colors.primary }]}
                        >
                          Edited
                        </Text>
                      </View>
                    )}
                    <Feather
                      name="chevron-right"
                      size={13}
                      color={colors.primary}
                      style={{ marginLeft: "auto" }}
                    />
                  </View>
                  {task.submission.comment ? (
                    <Text
                      style={[
                        styles.submissionComment,
                        { color: colors.foreground },
                      ]}
                      numberOfLines={2}
                    >
                      "{task.submission.comment}"
                    </Text>
                  ) : null}
                  {task.submission.fileNames.length > 0 && (
                    <View style={styles.fileList}>
                      {task.submission.fileNames.map((f, i) => (
                        <View
                          key={i}
                          style={[
                            styles.fileChip,
                            {
                              backgroundColor: colors.card,
                              borderColor: colors.border,
                            },
                          ]}
                        >
                          <Feather
                            name="paperclip"
                            size={11}
                            color={colors.mutedForeground}
                          />
                          <Text
                            style={[styles.fileName, { color: colors.foreground }]}
                          >
                            {f}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        {editMode && (
          <TouchableOpacity
            style={[
              styles.primaryBtn,
              { backgroundColor: canSave ? colors.primary : colors.muted },
            ]}
            onPress={handleSave}
            disabled={!canSave || saving}
            activeOpacity={0.8}
          >
            <Feather
              name={saving ? "loader" : "save"}
              size={18}
              color={canSave ? "#ffffff" : colors.mutedForeground}
            />
            <Text
              style={[
                styles.primaryBtnText,
                { color: canSave ? "#ffffff" : colors.mutedForeground },
              ]}
            >
              {saving ? "Saving…" : "Save Changes"}
            </Text>
          </TouchableOpacity>
        )}

        {!editMode && isAdmin && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[
                styles.secondaryBtn,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
              onPress={handleDelete}
              activeOpacity={0.8}
            >
              <Feather name="trash-2" size={16} color="#ef4444" />
              <Text style={[styles.secondaryBtnText, { color: "#ef4444" }]}>
                Delete
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.primaryBtn,
                { backgroundColor: colors.primary, flex: 1 },
              ]}
              onPress={enterEditMode}
              activeOpacity={0.8}
            >
              <Feather name="edit-2" size={16} color="#ffffff" />
              <Text style={[styles.primaryBtnText, { color: "#ffffff" }]}>
                Edit Task
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {!editMode && !isAdmin && (
          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: colors.muted }]}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={[styles.primaryBtnText, { color: colors.mutedForeground }]}>
              Close
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  closeBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  content: { paddingHorizontal: 20, paddingTop: 20, gap: 20 },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusText: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1, lineHeight: 18 },
  editedBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  editedText: { fontSize: 10, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.4 },
  section: { gap: 10 },
  sectionLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold", lineHeight: 20 },
  metaGrid: { gap: 8 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 7 },
  metaValue: { fontSize: 13, fontFamily: "Inter_400Regular" },
  descBox: { borderRadius: 12, borderWidth: 1, padding: 14 },
  descText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  submissionBox: { borderRadius: 10, borderWidth: 1, padding: 12, gap: 8 },
  submissionHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  submissionLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  submissionComment: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18, fontStyle: "italic" },
  fileList: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  fileChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  fileName: { fontSize: 12, fontFamily: "Inter_500Medium" },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 4,
  },
  primaryBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  actionRow: { flexDirection: "row", gap: 10, marginTop: 4 },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    borderWidth: 1,
  },
  secondaryBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  fieldGroup: { gap: 10 },
  label: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  servantRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  servantChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  chipAvatar: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  chipAvatarText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  servantChipText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  classRow: { gap: 8 },
  classChip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, borderWidth: 1 },
  classChipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  input: { borderRadius: 12, borderWidth: 1, padding: 14, fontSize: 15, fontFamily: "Inter_400Regular" },
  textArea: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    minHeight: 110,
  },
});
