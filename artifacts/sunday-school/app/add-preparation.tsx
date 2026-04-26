import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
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

export const MOCK_SERVANTS = [
  { id: "2", name: "Mark Girgis" },
  { id: "4", name: "Sarah Nabil" },
  { id: "5", name: "Peter Samir" },
];

export default function AddTaskScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { addTask } = useAppData();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [gradeClass, setGradeClass] = useState("Grade 10-12");
  const [dueDate, setDueDate] = useState("");
  const [assignedToId, setAssignedToId] = useState(MOCK_SERVANTS[0].id);

  if (user?.role !== "admin") {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, alignItems: "center", justifyContent: "center", gap: 12 }]}>
        <Feather name="lock" size={32} color={colors.mutedForeground} />
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 14 }}>
          Only admins can assign tasks.
        </Text>
        <TouchableOpacity onPress={() => router.back()} style={{ paddingHorizontal: 24, paddingVertical: 10, borderRadius: 20, backgroundColor: colors.primary }}>
          <Text style={{ color: "#ffffff", fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const canSubmit = title.trim() && description.trim() && dueDate.trim();
  const assignedTo = MOCK_SERVANTS.find((s) => s.id === assignedToId)!;

  function handleCreate() {
    if (!canSubmit || !user) return;
    addTask({
      title: title.trim(),
      description: description.trim(),
      gradeClass,
      dueDate: dueDate.trim(),
      assignedToId,
      assignedToName: assignedTo.name,
      assignedById: user.id,
      assignedByName: user.name,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.navBar, { paddingTop: topPad + 8 }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="x" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: colors.foreground }]}>Assign Task</Text>
        <TouchableOpacity
          style={[styles.createBtn, { backgroundColor: canSubmit ? colors.primary : colors.muted }]}
          onPress={handleCreate}
          disabled={!canSubmit}
        >
          <Text style={[styles.createBtnText, { color: canSubmit ? "#ffffff" : colors.mutedForeground }]}>
            Assign
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Assign To</Text>
          <View style={styles.servantRow}>
            {MOCK_SERVANTS.map((s) => (
              <TouchableOpacity
                key={s.id}
                style={[
                  styles.servantChip,
                  { backgroundColor: colors.muted, borderColor: colors.border },
                  assignedToId === s.id && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}
                onPress={() => setAssignedToId(s.id)}
              >
                <View style={[styles.chipAvatar, { backgroundColor: assignedToId === s.id ? "rgba(255,255,255,0.3)" : colors.secondary + "30" }]}>
                  <Text style={[styles.chipAvatarText, { color: assignedToId === s.id ? "#ffffff" : colors.primary }]}>
                    {s.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </Text>
                </View>
                <Text style={[styles.servantChipText, { color: assignedToId === s.id ? "#ffffff" : colors.foreground }]}>
                  {s.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Class</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.classRow}>
            {CLASSES.map((cls) => (
              <TouchableOpacity
                key={cls}
                style={[
                  styles.classChip,
                  { backgroundColor: colors.muted, borderColor: colors.border },
                  gradeClass === cls && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}
                onPress={() => setGradeClass(cls)}
              >
                <Text style={[styles.classChipText, { color: gradeClass === cls ? "#ffffff" : colors.mutedForeground }]}>
                  {cls}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.fieldGroup}>
          <View style={styles.labelRow}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Task Title</Text>
            <Text style={{ color: "#c0392b", fontSize: 14 }}>*</Text>
          </View>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Prepare Sunday Lesson — The Beatitudes"
            placeholderTextColor={colors.mutedForeground}
            maxLength={100}
          />
        </View>

        <View style={styles.fieldGroup}>
          <View style={styles.labelRow}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Instructions</Text>
            <Text style={{ color: "#c0392b", fontSize: 14 }}>*</Text>
          </View>
          <TextInput
            style={[styles.textArea, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={description}
            onChangeText={setDescription}
            placeholder="Describe what you need the servant to prepare, submit, or deliver..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
            maxLength={500}
          />
        </View>

        <View style={styles.fieldGroup}>
          <View style={styles.labelRow}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Due Date</Text>
            <Text style={{ color: "#c0392b", fontSize: 14 }}>*</Text>
          </View>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={dueDate}
            onChangeText={setDueDate}
            placeholder="e.g. May 10, 2026"
            placeholderTextColor={colors.mutedForeground}
            maxLength={30}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  navTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  createBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  createBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  content: { paddingHorizontal: 20, gap: 22, paddingTop: 8 },
  fieldGroup: { gap: 10 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 4 },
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
  textArea: { borderRadius: 12, borderWidth: 1, padding: 14, fontSize: 15, fontFamily: "Inter_400Regular", minHeight: 110 },
});
