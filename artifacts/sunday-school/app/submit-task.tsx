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

const MOCK_FILE_OPTIONS = [
  "lesson_plan.pdf",
  "activity_sheet.docx",
  "photos.zip",
  "notes.txt",
  "presentation.pptx",
  "worksheet.pdf",
];

export default function SubmitTaskScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tasks, submitTask, deleteSubmission } = useAppData();
  const { user } = useAuth();

  const task = tasks.find((t) => t.id === id);

  const [editMode, setEditMode] = useState(false);
  const [comment, setComment] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  if (!task) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>Task not found.</Text>
      </View>
    );
  }

  const isOwner = user?.id === task.assignedToId;
  const isAdmin = user?.role === "admin";

  const isPending = task.status === "Pending";
  const isSubmitted = task.status === "Submitted";
  const isReviewed = task.status === "Reviewed";

  const isFormMode = (isPending && isOwner && !isAdmin) || (editMode && isOwner && !isAdmin);

  function enterEditMode() {
    setComment(task.submission?.comment ?? "");
    setSelectedFiles(task.submission?.fileNames ?? []);
    setEditMode(true);
  }

  function cancelEdit() {
    setEditMode(false);
    setComment("");
    setSelectedFiles([]);
  }

  function toggleFile(name: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedFiles((prev) =>
      prev.includes(name) ? prev.filter((f) => f !== name) : [...prev, name]
    );
  }

  async function handleSave() {
    if (!comment.trim() && selectedFiles.length === 0) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaving(true);

    const now = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    submitTask(id as string, {
      comment: comment.trim(),
      fileNames: selectedFiles,
      submittedAt: now,
    });

    setTimeout(() => {
      setSaving(false);
      if (editMode) {
        setEditMode(false);
      } else {
        router.back();
      }
    }, 400);
  }

  function handleDelete() {
    if (Platform.OS === "web") {
      deleteSubmission(id as string);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      router.back();
    } else {
      Alert.alert(
        "Delete Submission",
        "Are you sure you want to delete this submission? The task will go back to Pending.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: () => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              deleteSubmission(id as string);
              router.back();
            },
          },
        ]
      );
    }
  }

  const canSave = comment.trim().length > 0 || selectedFiles.length > 0;

  const headerTitle = isPending
    ? "Submit Work"
    : editMode
    ? "Edit Submission"
    : "Submission Details";

  const statusBannerColor =
    isReviewed
      ? { bg: "#4caf7a18", text: "#4caf7a" }
      : { bg: "#3b82f618", text: "#2563eb" };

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
        {!isFormMode && (
          <View
            style={[
              styles.statusBanner,
              {
                backgroundColor: statusBannerColor.bg,
                borderColor: statusBannerColor.text + "44",
              },
            ]}
          >
            <Feather
              name={isReviewed ? "check-circle" : "upload"}
              size={15}
              color={statusBannerColor.text}
            />
            <Text
              style={[styles.statusBannerText, { color: statusBannerColor.text }]}
            >
              {isReviewed
                ? "This submission has been reviewed"
                : "Your work has been submitted successfully"}
            </Text>
          </View>
        )}

        <View
          style={[
            styles.taskSummary,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.taskTitle, { color: colors.foreground }]}>
            {task.title}
          </Text>
          <View style={styles.metaRow}>
            <Feather name="users" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {task.gradeClass}
            </Text>
            <Text style={[styles.dot, { color: colors.border }]}>·</Text>
            <Feather name="calendar" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              Due {task.dueDate}
            </Text>
          </View>
          <Text
            style={[styles.taskDesc, { color: colors.mutedForeground }]}
            numberOfLines={3}
          >
            {task.description}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.foreground }]}>
            {isFormMode ? (isPending ? "Add a Comment" : "Edit Comment") : "Comment"}
          </Text>

          {isFormMode ? (
            <TextInput
              style={[
                styles.textArea,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
              placeholder="Add a comment about your submission…"
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={comment}
              onChangeText={setComment}
              autoFocus={editMode}
            />
          ) : (
            <View
              style={[
                styles.readOnlyBox,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              {task.submission?.comment ? (
                <Text style={[styles.readOnlyText, { color: colors.foreground }]}>
                  {task.submission.comment}
                </Text>
              ) : (
                <Text
                  style={[
                    styles.readOnlyText,
                    { color: colors.mutedForeground, fontStyle: "italic" },
                  ]}
                >
                  No comment provided.
                </Text>
              )}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.foreground }]}>
            {isFormMode ? (isPending ? "Attach Files" : "Edit Files") : "Attached Files"}
          </Text>

          {isFormMode && (
            <Text style={[styles.sectionHint, { color: colors.mutedForeground }]}>
              Select the files you are submitting (demo)
            </Text>
          )}

          {isFormMode ? (
            <View style={styles.fileGrid}>
              {MOCK_FILE_OPTIONS.map((name) => {
                const selected = selectedFiles.includes(name);
                return (
                  <TouchableOpacity
                    key={name}
                    style={[
                      styles.fileOption,
                      {
                        backgroundColor: selected
                          ? colors.primary + "18"
                          : colors.card,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => toggleFile(name)}
                    activeOpacity={0.7}
                  >
                    <Feather
                      name="paperclip"
                      size={13}
                      color={selected ? colors.primary : colors.mutedForeground}
                    />
                    <Text
                      style={[
                        styles.fileName,
                        {
                          color: selected ? colors.primary : colors.foreground,
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {name}
                    </Text>
                    {selected && (
                      <Feather
                        name="check"
                        size={13}
                        color={colors.primary}
                        style={{ marginLeft: "auto" }}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : task.submission && task.submission.fileNames.length > 0 ? (
            <View style={styles.fileGrid}>
              {task.submission.fileNames.map((name) => (
                <View
                  key={name}
                  style={[
                    styles.fileOption,
                    {
                      backgroundColor: colors.primary + "12",
                      borderColor: colors.primary + "55",
                    },
                  ]}
                >
                  <Feather name="paperclip" size={13} color={colors.primary} />
                  <Text
                    style={[styles.fileName, { color: colors.foreground }]}
                    numberOfLines={1}
                  >
                    {name}
                  </Text>
                  <Feather
                    name="check"
                    size={13}
                    color={colors.primary}
                    style={{ marginLeft: "auto" }}
                  />
                </View>
              ))}
            </View>
          ) : (
            <View
              style={[
                styles.readOnlyBox,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text
                style={[
                  styles.readOnlyText,
                  { color: colors.mutedForeground, fontStyle: "italic" },
                ]}
              >
                No files attached.
              </Text>
            </View>
          )}
        </View>

        {isFormMode && (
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
              name={saving ? "loader" : "upload"}
              size={18}
              color={canSave ? "#ffffff" : colors.mutedForeground}
            />
            <Text
              style={[
                styles.primaryBtnText,
                { color: canSave ? "#ffffff" : colors.mutedForeground },
              ]}
            >
              {saving
                ? editMode
                  ? "Saving…"
                  : "Submitting…"
                : editMode
                ? "Save Changes"
                : "Submit Work"}
            </Text>
          </TouchableOpacity>
        )}

        {!isFormMode && isSubmitted && isOwner && !isAdmin && (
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
              style={[styles.primaryBtn, { backgroundColor: colors.primary, flex: 1 }]}
              onPress={enterEditMode}
              activeOpacity={0.8}
            >
              <Feather name="edit-2" size={16} color="#ffffff" />
              <Text style={[styles.primaryBtnText, { color: "#ffffff" }]}>
                Edit Submission
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {!isFormMode && !(isOwner && !isAdmin && isSubmitted) && (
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
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  content: { paddingHorizontal: 20, paddingTop: 20, gap: 20 },
  statusBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusBannerText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    flex: 1,
    lineHeight: 18,
  },
  taskSummary: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 6 },
  taskTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", lineHeight: 20 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  metaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  dot: { fontSize: 14 },
  taskDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19 },
  section: { gap: 8 },
  sectionLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  sectionHint: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: -4 },
  readOnlyBox: { borderRadius: 12, borderWidth: 1, padding: 14 },
  readOnlyText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 21 },
  textArea: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    minHeight: 100,
    lineHeight: 20,
  },
  fileGrid: { gap: 8 },
  fileOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
  },
  fileName: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 },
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
  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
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
});
