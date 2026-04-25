import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useColors } from "@/hooks/useColors";

const DAILY_VERSES = [
  {
    text: "And whatever things you ask in prayer, believing, you will receive.",
    reference: "Matthew 21:22",
  },
  {
    text: "I can do all things through Christ who strengthens me.",
    reference: "Philippians 4:13",
  },
  {
    text: "For God so loved the world that He gave His only begotten Son, that whoever believes in Him should not perish but have everlasting life.",
    reference: "John 3:16",
  },
  {
    text: "Trust in the Lord with all your heart, and lean not on your own understanding.",
    reference: "Proverbs 3:5",
  },
  {
    text: "The Lord is my shepherd; I shall not want.",
    reference: "Psalm 23:1",
  },
  {
    text: "Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.",
    reference: "Joshua 1:9",
  },
  {
    text: "But seek first the kingdom of God and His righteousness, and all these things shall be added to you.",
    reference: "Matthew 6:33",
  },
];

function getTodaysVerse() {
  const day = new Date().getDay();
  return DAILY_VERSES[day % DAILY_VERSES.length];
}

export function VerseCard({ onExpand }: { onExpand?: () => void }) {
  const colors = useColors();
  const verse = getTodaysVerse();

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.primary }]}
      onPress={onExpand}
      activeOpacity={0.92}
    >
      <View style={styles.header}>
        <View style={styles.labelRow}>
          <Feather name="book-open" size={14} color="rgba(255,255,255,0.7)" />
          <Text style={styles.label}>Daily Verse · NKJV</Text>
        </View>
        <Text style={styles.reference}>{verse.reference}</Text>
      </View>
      <Text style={styles.verseText}>"{verse.text}"</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  header: {
    gap: 4,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  label: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  reference: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#ffffff",
  },
  verseText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.9)",
    lineHeight: 22,
    fontStyle: "italic",
  },
});
