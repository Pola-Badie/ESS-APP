import { Feather } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

function getNextSunday() {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const daysUntilSunday = dayOfWeek === 0 ? 7 : 7 - dayOfWeek;
  const nextSunday = new Date(today);
  nextSunday.setDate(today.getDate() + daysUntilSunday);
  return nextSunday;
}

export function MeetingCard() {
  const colors = useColors();
  const [daysLeft, setDaysLeft] = useState(0);
  const nextSunday = getNextSunday();

  useEffect(() => {
    const today = new Date();
    const diff = Math.ceil(
      (nextSunday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
    setDaysLeft(diff);
  }, []);

  const dayName = nextSunday.toLocaleDateString("en-US", { weekday: "long" });
  const dateStr = nextSunday.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.left}>
        <View style={styles.iconCircle}>
          <Feather name="calendar" size={18} color={colors.primary} />
        </View>
        <View>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Next Meeting</Text>
          <Text style={[styles.day, { color: colors.foreground }]}>
            {dayName}, {dateStr}
          </Text>
          <View style={styles.locationRow}>
            <Feather name="map-pin" size={12} color={colors.mutedForeground} />
            <Text style={[styles.location, { color: colors.mutedForeground }]}>
              Church Hall – Room 3B
            </Text>
          </View>
          <View style={styles.timeRow}>
            <Feather name="clock" size={12} color={colors.mutedForeground} />
            <Text style={[styles.time, { color: colors.mutedForeground }]}>10:00 AM</Text>
          </View>
        </View>
      </View>
      <View style={[styles.badge, { backgroundColor: colors.muted }]}>
        <Text style={[styles.badgeText, { color: colors.primary }]}>
          {daysLeft === 1 ? "Tomorrow" : `${daysLeft} days`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
  },
  left: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    flex: 1,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(30,58,110,0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  label: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  day: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 2,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  location: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  time: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
});
