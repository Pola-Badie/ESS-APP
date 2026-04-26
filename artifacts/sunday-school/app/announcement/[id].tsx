import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Image,
  ImageSourcePropType,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppData } from "@/context/AppDataContext";
import { useColors } from "@/hooks/useColors";

const CATEGORY_COLORS: Record<string, string> = {
  Important: "#ef4444",
  Reminder: "#c9a84c",
  Event: "#4a7fcb",
};

const LOCAL_IMAGES: Record<string, ImageSourcePropType> = {
  "2": require("@/assets/images/trip-gem.jpg"),
};

export default function AnnouncementDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { announcements } = useAppData();
  const announcement = announcements.find((a) => a.id === id);
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!announcement) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.centered}>
          <Text style={[styles.notFound, { color: colors.foreground }]}>
            Announcement not found
          </Text>
        </View>
      </View>
    );
  }

  const catColor = CATEGORY_COLORS[announcement.category] ?? colors.primary;
  const imageSource: ImageSourcePropType | null =
    LOCAL_IMAGES[announcement.id] ??
    (announcement.imageUrl ? { uri: announcement.imageUrl } : null);
  const hasImage = !!imageSource;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {!hasImage && (
        <View style={[styles.navBar, { paddingTop: topPad + 8 }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <Feather name="arrow-left" size={24} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.navTitle, { color: colors.foreground }]}>Announcement</Text>
          <View style={{ width: 24 }} />
        </View>
      )}

      <ScrollView
        contentContainerStyle={[
          { paddingBottom: Platform.OS === "web" ? 34 + 84 : 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {hasImage && (
          <View style={styles.heroWrap}>
            <Image
              source={imageSource!}
              style={styles.heroImage}
              resizeMode="cover"
            />
            <TouchableOpacity
              style={[styles.heroBackBtn, { paddingTop: topPad + 8 }]}
              onPress={() => router.back()}
            >
              <View style={styles.heroBackCircle}>
                <Feather name="arrow-left" size={20} color="#ffffff" />
              </View>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.content}>
          <View style={styles.metaRow}>
            <View style={[styles.badge, { backgroundColor: catColor + "20" }]}>
              <Text style={[styles.badgeText, { color: catColor }]}>{announcement.category}</Text>
            </View>
            <Text style={[styles.date, { color: colors.mutedForeground }]}>{announcement.date}</Text>
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>{announcement.title}</Text>
          <Text style={[styles.body, { color: colors.foreground }]}>{announcement.content}</Text>
          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <Feather name="user" size={14} color={colors.mutedForeground} />
            <Text style={[styles.postedBy, { color: colors.mutedForeground }]}>
              Posted by {announcement.postedBy}
            </Text>
          </View>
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
  content: { paddingHorizontal: 24, paddingTop: 20, gap: 16 },
  metaRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  badge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  badgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  date: { fontSize: 13, fontFamily: "Inter_400Regular" },
  title: { fontSize: 22, fontFamily: "Inter_700Bold", lineHeight: 30 },
  body: { fontSize: 16, fontFamily: "Inter_400Regular", lineHeight: 26 },
  footer: { flexDirection: "row", alignItems: "center", gap: 8, paddingTop: 16, borderTopWidth: 1, marginTop: 8 },
  postedBy: { fontSize: 13, fontFamily: "Inter_400Regular", fontStyle: "italic" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  notFound: { fontSize: 16, fontFamily: "Inter_400Regular" },
  backBtn: { padding: 20 },
  heroWrap: { position: "relative" },
  heroImage: { width: "100%", height: 260 },
  heroBackBtn: { position: "absolute", top: 0, left: 16 },
  heroBackCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
});
