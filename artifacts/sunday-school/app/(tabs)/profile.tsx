import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppData } from "@/context/AppDataContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

const ROLE_LABELS: Record<string, string> = {
  student: "Student",
  servant: "Servant",
  admin: "Admin",
};

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { getUserAttendance } = useAppData();
  const [notifications, setNotifications] = useState(true);
  const colorScheme = useColorScheme();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const attendanceCount = user ? getUserAttendance(user.id).length : 0;

  function handleLogout() {
    if (Platform.OS === "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      logout();
      router.replace("/login");
      return;
    }
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          logout();
          router.replace("/login");
        },
      },
    ]);
  }

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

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
      <View style={styles.profileHeader}>
        <View style={[styles.avatarLarge, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={[styles.userName, { color: colors.foreground }]}>{user.name}</Text>
        {user.grade && (
          <Text style={[styles.userGrade, { color: colors.mutedForeground }]}>{user.grade}</Text>
        )}
        <View style={styles.metaRow}>
          <View style={[styles.roleBadge, { backgroundColor: colors.secondary + "20" }]}>
            <Text style={[styles.roleText, { color: colors.secondary }]}>
              {ROLE_LABELS[user.role]}
            </Text>
          </View>
          <Text style={[styles.church, { color: colors.mutedForeground }]}>{user.church}</Text>
        </View>
      </View>

      <View style={[styles.statsRow]}>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.statNumber, { color: colors.primary }]}>{attendanceCount}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Sessions</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.statNumber, { color: colors.secondary }]}>Grade 12</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Class</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="award" size={24} color={colors.secondary} />
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Active</Text>
        </View>
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push("/(tabs)/attendance")}
        >
          <View style={styles.menuLeft}>
            <Feather name="calendar" size={18} color={colors.primary} />
            <Text style={[styles.menuText, { color: colors.foreground }]}>Attendance History</Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </TouchableOpacity>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.menuItem}>
          <View style={styles.menuLeft}>
            <Feather name="bell" size={18} color={colors.primary} />
            <Text style={[styles.menuText, { color: colors.foreground }]}>Notifications</Text>
          </View>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: colors.muted, true: colors.primary }}
            thumbColor="#ffffff"
          />
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuLeft}>
            <Feather name="info" size={18} color={colors.primary} />
            <Text style={[styles.menuText, { color: colors.foreground }]}>About the App</Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.logoutBtn, { borderColor: "#ef4444" }]}
        onPress={handleLogout}
        testID="logout-button"
      >
        <Feather name="log-out" size={18} color="#ef4444" />
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>

      <Text style={[styles.version, { color: colors.mutedForeground }]}>
        ESS v1.0.0 — Church of Archangel Michael, Sheraton, Cairo
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 20 },
  profileHeader: { alignItems: "center", gap: 8, paddingVertical: 8 },
  avatarLarge: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  avatarText: { color: "#ffffff", fontSize: 30, fontFamily: "Inter_700Bold" },
  userName: { fontSize: 22, fontFamily: "Inter_700Bold" },
  userGrade: { fontSize: 14, fontFamily: "Inter_400Regular" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 4 },
  roleBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  roleText: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  church: { fontSize: 13, fontFamily: "Inter_400Regular" },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  statNumber: { fontSize: 20, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  section: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  menuItem: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16 },
  menuLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  menuText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  divider: { height: 1, marginHorizontal: 16 },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  logoutText: { color: "#ef4444", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  version: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center", marginTop: -8 },
});
