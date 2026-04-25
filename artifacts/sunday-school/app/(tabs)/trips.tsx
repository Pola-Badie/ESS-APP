import { router } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TripCard } from "@/components/TripCard";
import { useAppData } from "@/context/AppDataContext";
import { useColors } from "@/hooks/useColors";

export default function TripsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { trips } = useAppData();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const upcoming = trips.filter((t) => t.status === "Upcoming");
  const open = trips.filter((t) => t.status === "Registration Open");
  const closed = trips.filter((t) => t.status === "Closed");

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
    >
      <Text style={[styles.title, { color: colors.foreground }]}>Trips & Activities</Text>

      {open.length > 0 && (
        <>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            Registration Open
          </Text>
          {open.map((t) => (
            <TripCard
              key={t.id}
              trip={t}
              onPress={() => router.push({ pathname: "/trip/[id]", params: { id: t.id } })}
            />
          ))}
        </>
      )}

      {upcoming.length > 0 && (
        <>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Upcoming</Text>
          {upcoming.map((t) => (
            <TripCard
              key={t.id}
              trip={t}
              onPress={() => router.push({ pathname: "/trip/[id]", params: { id: t.id } })}
            />
          ))}
        </>
      )}

      {closed.length > 0 && (
        <>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Closed</Text>
          {closed.map((t) => (
            <TripCard
              key={t.id}
              trip={t}
              onPress={() => router.push({ pathname: "/trip/[id]", params: { id: t.id } })}
            />
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 14 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -0.5, marginBottom: 4 },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 4,
  },
});
