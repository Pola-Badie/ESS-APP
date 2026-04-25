import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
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
import { useColors } from "@/hooks/useColors";

const MOCK_FILE_OPTIONS = [
  "lesson_plan.pdf",
  "activity_sheet.docx",
  "photos.zip",
  "notes.txt",
  "presentation.pptx",
  "worksheet.pdf",
];

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  Submitted: { bg: "#3b82f618", text: "#2563eb" },
  Reviewed: { bg: "#4caf7a18", text: "#4caf7a" },
};

export default function SubmitTaskScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tasks, submitTask } = useAppData();

  const task = tasks.find((t) => t.id === id);

  const [comment, setComment] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  if (!task) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>Task not found.</Text>
      </View>
    );
  }

  const isReadOnly = task.status !== "Pending";

  function toggleFile(name: string) {
    if (isReadOnly) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedFiles((prev) =>
      prev.includes(name) ? prev.filter((f) => f !== name) : [...prev, name]
    );
  }

  async function handleSubmit() {
    if (!comment.trim() && selectedFiles.length === 0) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSubmitting(true);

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
      setSubmitting(false);
      router.back();
    }, 400);
  }

  const canSubmit = comment.trim().length > 0 || selectedFiles.length > 0;
  const statusColors = STATUS_COLORS[task.status];

  const headerTitle = isReadOnly ? "Submission Details" : "Submit Work";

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
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Feather name="x" size={22} color={colors.foreground} />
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
        {isReadOnly && statusColors && (
          <View
            style={[
              styles.statusBanner,
              { backgroundColor: statusColors.bg, borderColor: statusColors.text + "44" },
            ]}
          >
            <Feather
              name={task.status === "Reviewed" ? "check-circle" : "upload"}
              size={15}
              color={statusColors.text}
            />
            <Text style={[styles.statusBannerText, { color: statusColors.text }]}>
              {task.status === "Reviewed"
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
            {isReadOnly ? "Comment" : "Add a Comment"}
          </Text>

          {isReadOnly ? (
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
                <Text style={[styles.readOnlyText, { color: colors.mutedForeground, fontStyle: "italic" }]}>
                  No comment provided.
                </Text>
              )}
            </View>
          ) : (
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
            />
          )}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.foreground }]}>
            {isReadOnly ? "Attached Files" : "Attach Files"}
          </Text>

          {!isReadOnly && (
            <Text style={[styles.sectionHint, { color: colors.mutedForeground }]}>
              Select the files you are submitting (demo)
            </Text>
          )}

          {isReadOnly ? (
            task.submission && task.submission.fileNames.length > 0 ? (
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
                <Text style={[styles.readOnlyText, { color: colors.mutedForeground, fontStyle: "italic" }]}>
                  No files attached.
                </Text>
              </View>
            )
          ) : (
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
                        { color: selected ? colors.primary : colors.foreground },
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
          )}
        </View>

        {!isReadOnly && (
          <TouchableOpacity
            style={[
              styles.submitBtn,
              { backgroundColor: canSubmit ? colors.primary : colors.muted },
            ]}
            onPress={handleSubmit}
            disabled={!canSubmit || submitting}
            activeOpacity={0.8}
          >
            <Feather
              name={submitting ? "loader" : "upload"}
              size={18}
              color={canSubmit ? "#ffffff" : colors.mutedForeground}
            />
            <Text
              style={[
                styles.submitBtnText,
                { color: canSubmit ? "#ffffff" : colors.mutedForeground },
              ]}
            >
              {submitting ? "Submitting…" : "Submit Work"}
            </Text>
          </TouchableOpacity>
        )}

        {isReadOnly && (
          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: colors.muted }]}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={[styles.submitBtnText, { color: colors.mutedForeground }]}>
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
  statusBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusBannerText: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1, lineHeight: 18 },
  taskSummary: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 6 },
  taskTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", lineHeight: 20 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  metaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  dot: { fontSize: 14 },
  taskDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19 },
  section: { gap: 8 },
  sectionLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  sectionHint: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: -4 },
  readOnlyBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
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
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 4,
  },
  submitBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
