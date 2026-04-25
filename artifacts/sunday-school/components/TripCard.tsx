import { Feather } from "@expo/vector-icons";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { Trip } from "@/context/AppDataContext";
import { useColors } from "@/hooks/useColors";

const TRIP_IMAGES: Record<string, ReturnType<typeof require>> = {
  "1": require("@/assets/images/trip-gem.jpg"),
  "2": require("@/assets/images/trip-monastery.jpg"),
  "3": require("@/assets/images/trip-beach.jpg"),
};

const STATUS_COLORS: Record<Trip["status"], { bg: string; text: string }> = {
  "Registration Open": { bg: "#4caf7a20", text: "#4caf7a" },
  Upcoming: { bg: "#4a7fcb20", text: "#4a7fcb" },
  Closed: { bg: "#ef444420", text: "#ef4444" },
};

interface Props {
  trip: Trip;
  onPress?: () => void;
}

export function TripCard({ trip, onPress }: Props) {
  const colors = useColors();
  const statusStyle = STATUS_COLORS[trip.status];
  const imageSource = TRIP_IMAGES[trip.id];

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.imageArea}>
        {imageSource ? (
          <Image source={imageSource} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={[styles.imagePlaceholder, { backgroundColor: colors.muted }]}>
            <Feather name="map" size={32} color={colors.mutedForeground} />
          </View>
        )}
        <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
          <Text style={[styles.statusText, { color: statusStyle.text }]}>{trip.status}</Text>
        </View>
      </View>
      <View style={styles.content}>
        <Text style={[styles.name, { color: colors.foreground }]}>{trip.name}</Text>
        <View style={styles.metaRow}>
          <Feather name="calendar" size={13} color={colors.mutedForeground} />
          <Text style={[styles.meta, { color: colors.mutedForeground }]}>{trip.dateRange}</Text>
        </View>
        <View style={styles.metaRow}>
          <Feather name="map-pin" size={13} color={colors.mutedForeground} />
          <Text style={[styles.meta, { color: colors.mutedForeground }]}>{trip.location}</Text>
        </View>
        {trip.cost && (
          <View style={styles.metaRow}>
            <Feather name="tag" size={13} color={colors.secondary} />
            <Text style={[styles.cost, { color: colors.secondary }]}>{trip.cost}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  imageArea: {
    position: "relative",
  },
  image: {
    width: "100%",
    height: 160,
  },
  imagePlaceholder: {
    height: 160,
    alignItems: "center",
    justifyContent: "center",
  },
  statusBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  content: {
    padding: 14,
    gap: 6,
  },
  name: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 2,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  meta: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  cost: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
});
