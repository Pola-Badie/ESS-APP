import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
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
import type { Preparation } from "@/context/AppDataContext";

type Filter = "All" | "Mine" | "Submitted" | "Reviewed";
const FILTERS: Filter[] = ["All", "Mine", "Submitted", "Reviewed"];

function PrepCard({
  prep,
  isAdmin,
  onReview,
}: {
  prep: Preparation;
  isAdmin: boolean;
  onReview: (id: string) => void;
}) {
  const colors = useColors();
  const isReviewed = prep.status === "Reviewed";

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: isReviewed ? colors.border : colors.secondary + "60",
          borderLeftWidth: 4,
          borderLeftColor: isReviewed ? colors.border : colors.primary,
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.topic, { color: colors.foreground }]}>{prep.topic}</Text>
          <Text style={[styles.meta, { color: colors.mutedForeground }]}>
            {prep.gradeClass} · {prep.sundayDate}
          </Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: isReviewed ? "#4caf7a20" : colors.primary + "18" },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: isReviewed ? "#4caf7a" : colors.primary },
            ]}
          >
            {prep.status}
          </Text>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.cardBody}>
        <View style={styles.detailRow}>
          <Feather name="book" size={13} color={colors.mutedForeground} />
          <Text style={[styles.detailText, { color: colors.foreground }]}>
            <Text style={{ color: colors.mutedForeground }}>Verse: </Text>
            {prep.bibleVerse}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Feather name="target" size={13} color={colors.mutedForeground} />
          <Text style={[styles.detailText, { color: colors.foreground }]} numberOfLines={2}>
            <Text style={{ color: colors.mutedForeground }}>Objective: </Text>
            {prep.objective}
          </Text>
        </View>
        {prep.materials ? (
          <View style={styles.detailRow}>
            <Feather name="package" size={13} color={colors.mutedForeground} />
            <Text style={[styles.detailText, { color: colors.foreground }]} numberOfLines={1}>
              <Text style={{ color: colors.mutedForeground }}>Materials: </Text>
              {prep.materials}
            </Text>
          </View>
        ) : null}
        {prep.notes ? (
          <View style={styles.detailRow}>
            <Feather name="message-circle" size={13} color={colors.mutedForeground} />
            <Text style={[styles.detailText, { color: colors.foreground }]} numberOfLines={1}>
              <Text style={{ color: colors.mutedForeground }}>Notes: </Text>
              {prep.notes}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.servantRow}>
          <View style={[styles.avatarSmall, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarSmallText}>
              {prep.servantName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.servantName, { color: colors.mutedForeground }]}>
            {prep.servantName} · {prep.submittedAt}
          </Text>
        </View>
        {isAdmin && !isReviewed && (
          <TouchableOpacity
            style={[styles.reviewBtn, { backgroundColor: "#4caf7a20", borderColor: "#4caf7a40" }]}
            onPress={() => onReview(prep.id)}
          >
            <Feather name="check" size={13} color="#4caf7a" />
            <Text style={[styles.reviewBtnText, { color: "#4caf7a" }]}>Mark Reviewed</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function PreparationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { preparations, markPreparationReviewed } = useAppData();
  const [activeFilter, setActiveFilter] = useState<Filter>("All");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const isAdmin = user?.role === "admin";
  const isServant = user?.role === "servant" || isAdmin;

  const filtered = preparations.filter((p) => {
    if (activeFilter === "Mine") return p.servantId === user?.id;
    if (activeFilter === "Submitted") return p.status === "Submitted";
    if (activeFilter === "Reviewed") return p.status === "Reviewed";
    return true;
  });

  function handleReview(id: string) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    markPreparationReviewed(id);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>Preparations</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {isAdmin ? "All servant submissions" : "Your lesson preparations"}
          </Text>
        </View>
        {isServant && (
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/add-preparation")}
          >
            <Feather name="plus" size={20} color="#ffffff" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersRow}
      >
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[
              styles.filterChip,
              { backgroundColor: colors.muted, borderColor: colors.border },
              activeFilter === f && { backgroundColor: colors.primary, borderColor: colors.primary },
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setActiveFilter(f);
            }}
          >
            <Text
              style={[
                styles.filterText,
                { color: colors.mutedForeground },
                activeFilter === f && { color: "#ffffff" },
              ]}
            >
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        contentContainerStyle={[
          styles.list,
          { paddingBottom: Platform.OS === "web" ? 34 + 84 : 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="clipboard" size={44} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No preparations yet</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {isServant
                ? "Tap + to submit your first lesson preparation."
                : "Preparations from servants will appear here."}
            </Text>
          </View>
        ) : (
          filtered.map((p) => (
            <PrepCard
              key={p.id}
              prep={p}
              isAdmin={isAdmin}
              onReview={handleReview}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  addBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", marginTop: 4 },
  filtersRow: { paddingHorizontal: 20, gap: 8, paddingBottom: 12 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  filterText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  list: { paddingHorizontal: 20, gap: 14 },
  emptyState: { alignItems: "center", gap: 10, paddingTop: 60, paddingHorizontal: 32 },
  emptyTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
    paddingBottom: 10,
  },
  topic: { fontSize: 15, fontFamily: "Inter_600SemiBold", lineHeight: 20 },
  meta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: "flex-start" },
  statusText: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.4 },
  divider: { height: 1, marginHorizontal: 14 },
  cardBody: { padding: 14, gap: 8 },
  detailRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  detailText: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 18 },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingBottom: 12,
    paddingTop: 4,
    gap: 10,
  },
  servantRow: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1 },
  avatarSmall: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  avatarSmallText: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#ffffff" },
  servantName: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1 },
  reviewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  reviewBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});
