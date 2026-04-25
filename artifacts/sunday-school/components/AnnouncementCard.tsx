import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { Announcement } from "@/context/AppDataContext";
import { useColors } from "@/hooks/useColors";

const CATEGORY_COLORS: Record<Announcement["category"], string> = {
  Important: "#ef4444",
  Reminder: "#c9a84c",
  Event: "#4a7fcb",
};

interface Props {
  announcement: Announcement;
  onPress?: () => void;
}

export function AnnouncementCard({ announcement, onPress }: Props) {
  const colors = useColors();
  const catColor = CATEGORY_COLORS[announcement.category];

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.header}>
        <View style={[styles.badge, { backgroundColor: catColor + "20" }]}>
          <Text style={[styles.badgeText, { color: catColor }]}>{announcement.category}</Text>
        </View>
        <Text style={[styles.date, { color: colors.mutedForeground }]}>{announcement.date}</Text>
      </View>
      <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={2}>
        {announcement.title}
      </Text>
      <Text style={[styles.preview, { color: colors.mutedForeground }]} numberOfLines={2}>
        {announcement.preview}
      </Text>
      <Text style={[styles.postedBy, { color: colors.mutedForeground }]}>
        — {announcement.postedBy}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    gap: 8,
    borderWidth: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  date: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  title: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 22,
  },
  preview: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  postedBy: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    fontStyle: "italic",
  },
});
