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

const CLASSES = ["Grade 10", "Grade 11", "Grade 12", "Grade 10-12"];

export default function AddPreparationScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { addPreparation } = useAppData();

  const [gradeClass, setGradeClass] = useState("Grade 10-12");
  const [sundayDate, setSundayDate] = useState(() => {
    const today = new Date();
    const day = today.getDay();
    const diff = (7 - day) % 7 || 7;
    const nextSunday = new Date(today);
    nextSunday.setDate(today.getDate() + diff);
    return nextSunday.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  });
  const [topic, setTopic] = useState("");
  const [bibleVerse, setBibleVerse] = useState("");
  const [objective, setObjective] = useState("");
  const [materials, setMaterials] = useState("");
  const [notes, setNotes] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const canSubmit = topic.trim() && bibleVerse.trim() && objective.trim();

  function handleSubmit() {
    if (!canSubmit || !user) return;
    addPreparation({
      servantId: user.id,
      servantName: user.name,
      gradeClass,
      sundayDate,
      topic: topic.trim(),
      bibleVerse: bibleVerse.trim(),
      objective: objective.trim(),
      materials: materials.trim(),
      notes: notes.trim(),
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
        <Text style={[styles.navTitle, { color: colors.foreground }]}>Submit Preparation</Text>
        <TouchableOpacity
          style={[styles.submitBtn, { backgroundColor: canSubmit ? colors.primary : colors.muted }]}
          onPress={handleSubmit}
          disabled={!canSubmit}
        >
          <Text style={[styles.submitBtnText, { color: canSubmit ? "#ffffff" : colors.mutedForeground }]}>
            Submit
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
        <View style={[styles.infoBox, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="info" size={15} color={colors.mutedForeground} />
          <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
            Submit your lesson preparation before Sunday so servants and admins can review it.
          </Text>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Class</Text>
          <View style={styles.classRow}>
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
                <Text
                  style={[
                    styles.classChipText,
                    { color: colors.mutedForeground },
                    gradeClass === cls && { color: "#ffffff" },
                  ]}
                >
                  {cls}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Sunday Date</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={sundayDate}
            onChangeText={setSundayDate}
            placeholder="e.g. May 4, 2026"
            placeholderTextColor={colors.mutedForeground}
          />
        </View>

        <View style={styles.fieldGroup}>
          <View style={styles.labelRow}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Lesson Topic</Text>
            <Text style={[styles.required, { color: "#c0392b" }]}>*</Text>
          </View>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={topic}
            onChangeText={setTopic}
            placeholder="e.g. The Sermon on the Mount"
            placeholderTextColor={colors.mutedForeground}
            maxLength={100}
          />
        </View>

        <View style={styles.fieldGroup}>
          <View style={styles.labelRow}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Bible Verse / Reading</Text>
            <Text style={[styles.required, { color: "#c0392b" }]}>*</Text>
          </View>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={bibleVerse}
            onChangeText={setBibleVerse}
            placeholder="e.g. Matthew 5:1-12"
            placeholderTextColor={colors.mutedForeground}
            maxLength={100}
          />
        </View>

        <View style={styles.fieldGroup}>
          <View style={styles.labelRow}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Lesson Objective</Text>
            <Text style={[styles.required, { color: "#c0392b" }]}>*</Text>
          </View>
          <TextInput
            style={[styles.textArea, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={objective}
            onChangeText={setObjective}
            placeholder="What will students learn or take away from this lesson?"
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            maxLength={300}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Materials Needed</Text>
          <TextInput
            style={[styles.textArea, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={materials}
            onChangeText={setMaterials}
            placeholder="e.g. Printed handout, markers, Bible, whiteboard..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            maxLength={300}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Additional Notes</Text>
          <TextInput
            style={[styles.textArea, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Any other notes or prayer requests for this lesson..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            maxLength={400}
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
  submitBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  submitBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  content: { paddingHorizontal: 20, gap: 20, paddingTop: 8 },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  infoText: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 19 },
  fieldGroup: { gap: 8 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  label: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  required: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  classRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  classChip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, borderWidth: 1 },
  classChipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  textArea: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    minHeight: 90,
  },
});
