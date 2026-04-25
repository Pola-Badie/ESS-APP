import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppData } from "@/context/AppDataContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

const TRIP_IMAGES: Record<string, ReturnType<typeof require>> = {
  "1": require("@/assets/images/trip-gem.jpg"),
  "2": require("@/assets/images/trip-monastery.jpg"),
  "3": require("@/assets/images/trip-beach.jpg"),
};

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  "Registration Open": { bg: "#4caf7a20", text: "#4caf7a" },
  Upcoming: { bg: "#4a7fcb20", text: "#4a7fcb" },
  Closed: { bg: "#ef444420", text: "#ef4444" },
};

export default function TripDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { trips, registerForTrip } = useAppData();
  const { user } = useAuth();
  const trip = trips.find((t) => t.id === id);
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!trip) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.centered}>
          <Text style={{ color: colors.foreground }}>Trip not found</Text>
        </View>
      </View>
    );
  }

  const statusStyle = STATUS_COLORS[trip.status] ?? STATUS_COLORS["Upcoming"];
  const isRegistered = user && (trip.registeredUsers ?? []).includes(user.id);

  function handleRegister() {
    if (!user) return;
    registerForTrip(trip!.id, user.id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Registered!", `You've registered interest for "${trip!.name}". A servant will confirm your spot.`);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.navBar, { paddingTop: topPad + 8 }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-left" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: colors.foreground }]}>Trip Details</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Platform.OS === "web" ? 34 + 84 : 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {TRIP_IMAGES[trip.id] ? (
          <Image source={TRIP_IMAGES[trip.id]} style={styles.heroImage} resizeMode="cover" />
        ) : (
          <View style={[styles.imagePlaceholder, { backgroundColor: colors.muted }]}>
            <Feather name="map" size={48} color={colors.mutedForeground} />
          </View>
        )}

        <View style={styles.titleRow}>
          <Text style={[styles.name, { color: colors.foreground }]}>{trip.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
            <Text style={[styles.statusText, { color: statusStyle.text }]}>{trip.status}</Text>
          </View>
        </View>

        <View style={styles.metaGrid}>
          <View style={[styles.metaItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="calendar" size={18} color={colors.primary} />
            <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>Date</Text>
            <Text style={[styles.metaValue, { color: colors.foreground }]}>{trip.dateRange}</Text>
          </View>
          <View style={[styles.metaItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="map-pin" size={18} color={colors.primary} />
            <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>Location</Text>
            <Text style={[styles.metaValue, { color: colors.foreground }]}>{trip.location}</Text>
          </View>
          {trip.cost && (
            <View style={[styles.metaItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="tag" size={18} color={colors.secondary} />
              <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>Cost</Text>
              <Text style={[styles.metaValue, { color: colors.secondary }]}>{trip.cost}</Text>
            </View>
          )}
          <View style={[styles.metaItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="users" size={18} color={colors.primary} />
            <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>Registered</Text>
            <Text style={[styles.metaValue, { color: colors.foreground }]}>
              {(trip.registeredUsers ?? []).length}
            </Text>
          </View>
        </View>

        <View>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>About this Trip</Text>
          <Text style={[styles.description, { color: colors.foreground }]}>{trip.description}</Text>
        </View>

        {trip.whatToBring.length > 0 && (
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>What to Bring</Text>
            <View style={styles.bringList}>
              {trip.whatToBring.map((item, idx) => (
                <View key={idx} style={styles.bringItem}>
                  <View style={[styles.bringDot, { backgroundColor: colors.secondary }]} />
                  <Text style={[styles.bringText, { color: colors.foreground }]}>{item}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {trip.status === "Registration Open" && (
          <TouchableOpacity
            style={[
              styles.registerBtn,
              {
                backgroundColor: isRegistered ? colors.success : colors.primary,
              },
            ]}
            onPress={isRegistered ? undefined : handleRegister}
            disabled={!!isRegistered}
          >
            <Feather name={isRegistered ? "check-circle" : "send"} size={18} color="#ffffff" />
            <Text style={styles.registerText}>
              {isRegistered ? "Interest Registered" : "Register Interest"}
            </Text>
          </TouchableOpacity>
        )}

        {trip.status === "Upcoming" && (
          <View style={[styles.comingSoonBtn, { backgroundColor: colors.muted }]}>
            <Text style={[styles.comingSoonText, { color: colors.mutedForeground }]}>
              Registration Opens Soon
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  navBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 12 },
  navTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  content: { gap: 20, paddingHorizontal: 20 },
  heroImage: { width: "100%", height: 220 },
  imagePlaceholder: { height: 220, alignItems: "center", justifyContent: "center" },
  titleRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10 },
  name: { fontSize: 22, fontFamily: "Inter_700Bold", flex: 1, lineHeight: 28 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, marginTop: 4 },
  statusText: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  metaGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metaItem: { width: "47%", padding: 14, borderRadius: 14, gap: 4, borderWidth: 1, alignItems: "flex-start" },
  metaLabel: { fontSize: 11, fontFamily: "Inter_400Regular", textTransform: "uppercase", letterSpacing: 0.5 },
  metaValue: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  description: { fontSize: 15, fontFamily: "Inter_400Regular", lineHeight: 24 },
  bringList: { gap: 8 },
  bringItem: { flexDirection: "row", alignItems: "center", gap: 10 },
  bringDot: { width: 8, height: 8, borderRadius: 4 },
  bringText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  registerBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, padding: 16, borderRadius: 14 },
  registerText: { color: "#ffffff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  comingSoonBtn: { padding: 16, borderRadius: 14, alignItems: "center" },
  comingSoonText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  backBtn: { padding: 20 },
});
