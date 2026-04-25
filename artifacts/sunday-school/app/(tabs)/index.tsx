import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AnnouncementCard } from "@/components/AnnouncementCard";
import { MeetingCard } from "@/components/MeetingCard";
import { VerseCard } from "@/components/VerseCard";
import { useAppData } from "@/context/AppDataContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

const STUDENT_QUICK_ACTIONS = [
  { icon: "camera" as const, label: "Attendance", route: "/(tabs)/attendance" as const },
  { icon: "book-open" as const, label: "Bible", route: "/(tabs)/bible" as const },
  { icon: "bell" as const, label: "News", route: "/(tabs)/announcements" as const },
  { icon: "map" as const, label: "Trips", route: "/(tabs)/trips" as const },
];

const SERVANT_QUICK_ACTIONS = [
  { icon: "camera" as const, label: "Attendance", route: "/(tabs)/attendance" as const },
  { icon: "clipboard" as const, label: "Prep", route: "/(tabs)/preparations" as const },
  { icon: "bell" as const, label: "News", route: "/(tabs)/announcements" as const },
  { icon: "book-open" as const, label: "Bible", route: "/(tabs)/bible" as const },
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { announcements } = useAppData();
  const [refreshing, setRefreshing] = React.useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  function onRefresh() {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }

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
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
      }
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.dateText, { color: colors.mutedForeground }]}>{today}</Text>
          <Text style={[styles.greeting, { color: colors.foreground }]}>
            {getGreeting()}, {user?.name?.split(" ")[0] ?? "Friend"}
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {user?.grade ? `${user.grade} – ` : ""}{user?.church}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.avatarCircle, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/(tabs)/profile")}
        >
          <Text style={styles.avatarText}>
            {user?.name
              ?.split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase() ?? "U"}
          </Text>
        </TouchableOpacity>
      </View>

      <VerseCard />

      <MeetingCard />

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Actions</Text>
      </View>
      <View style={styles.quickActionsRow}>
        {(user?.role === "student" ? STUDENT_QUICK_ACTIONS : SERVANT_QUICK_ACTIONS).map((action) => (
          <TouchableOpacity
            key={action.label}
            style={[styles.quickAction, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push(action.route);
            }}
            testID={`quick-action-${action.label}`}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: colors.muted }]}>
              <Feather name={action.icon} size={20} color={colors.primary} />
            </View>
            <Text style={[styles.quickActionLabel, { color: colors.foreground }]}>
              {action.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Announcements</Text>
        <TouchableOpacity onPress={() => router.push("/(tabs)/announcements")}>
          <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
        </TouchableOpacity>
      </View>
      {announcements.slice(0, 2).map((a) => (
        <AnnouncementCard
          key={a.id}
          announcement={a}
          onPress={() => router.push({ pathname: "/announcement/[id]", params: { id: a.id } })}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  dateText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 2,
  },
  greeting: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  seeAll: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  quickActionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  quickAction: {
    flex: 1,
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  quickActionLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
  },
});
