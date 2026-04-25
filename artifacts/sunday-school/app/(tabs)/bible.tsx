import { Feather } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

const BIBLE_BOOKS = [
  "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy",
  "Joshua", "Judges", "Ruth", "1 Samuel", "2 Samuel",
  "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles",
  "Ezra", "Nehemiah", "Esther", "Job", "Psalms", "Proverbs",
  "Ecclesiastes", "Song of Solomon", "Isaiah", "Jeremiah", "Lamentations",
  "Ezekiel", "Daniel", "Hosea", "Joel", "Amos", "Obadiah",
  "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai",
  "Zechariah", "Malachi",
  "Matthew", "Mark", "Luke", "John", "Acts",
  "Romans", "1 Corinthians", "2 Corinthians", "Galatians", "Ephesians",
  "Philippians", "Colossians", "1 Thessalonians", "2 Thessalonians",
  "1 Timothy", "2 Timothy", "Titus", "Philemon", "Hebrews",
  "James", "1 Peter", "2 Peter", "1 John", "2 John",
  "3 John", "Jude", "Revelation",
];

const CHAPTER_COUNTS: Record<string, number> = {
  Genesis: 50, Exodus: 40, Leviticus: 27, Numbers: 36, Deuteronomy: 34,
  Joshua: 24, Judges: 21, Ruth: 4, "1 Samuel": 31, "2 Samuel": 24,
  "1 Kings": 22, "2 Kings": 25, Psalms: 150, Proverbs: 31,
  Matthew: 28, Mark: 16, Luke: 24, John: 21, Acts: 28,
  Romans: 16, "1 Corinthians": 16, Revelation: 22,
};

function getChapterCount(book: string) {
  return CHAPTER_COUNTS[book] ?? 10;
}

const SAMPLE_VERSES: Record<string, string[]> = {
  Matthew: [
    "1 The book of the genealogy of Jesus Christ, the Son of David, the Son of Abraham:",
    "2 Abraham begot Isaac, Isaac begot Jacob, and Jacob begot Judah and his brothers.",
    "3 Judah begot Perez and Zerah by Tamar, Perez begot Hezron, and Hezron begot Ram.",
    "4 Ram begot Amminadab, Amminadab begot Nahshon, and Nahshon begot Salmon.",
    "5 Salmon begot Boaz by Rahab, Boaz begot Obed by Ruth, Obed begot Jesse,",
    "6 and Jesse begot David the king. David the king begot Solomon by her who had been the wife of Uriah.",
    "23 'Behold, the virgin shall be with child, and bear a Son, and they shall call His name Immanuel,' which is translated, 'God with us.'",
    "24 Then Joseph, being aroused from sleep, did as the angel of the Lord commanded him and took to him his wife,",
    "25 and did not know her till she had brought forth her firstborn Son. And he called His name Jesus.",
  ],
  John: [
    "1 In the beginning was the Word, and the Word was with God, and the Word was God.",
    "2 He was in the beginning with God.",
    "3 All things were made through Him, and without Him nothing was made that was made.",
    "4 In Him was life, and the life was the light of men.",
    "5 And the light shines in the darkness, and the darkness did not comprehend it.",
    "14 And the Word became flesh and dwelt among us, and we beheld His glory, the glory as of the only begotten of the Father, full of grace and truth.",
    "16 And of His fullness we have all received, and grace for grace.",
    "17 For the law was given through Moses, but grace and truth came through Jesus Christ.",
  ],
  Psalms: [
    "1 The Lord is my shepherd; I shall not want.",
    "2 He makes me to lie down in green pastures; He leads me beside the still waters.",
    "3 He restores my soul; He leads me in the paths of righteousness for His name's sake.",
    "4 Yea, though I walk through the valley of the shadow of death, I will fear no evil; for You are with me; Your rod and Your staff, they comfort me.",
    "5 You prepare a table before me in the presence of my enemies; You anoint my head with oil; my cup runs over.",
    "6 Surely goodness and mercy shall follow me all the days of my life; and I will dwell in the house of the Lord forever.",
  ],
};

type ViewMode = "books" | "chapters" | "reading";

export default function BibleScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [view, setView] = useState<ViewMode>("books");
  const [selectedBook, setSelectedBook] = useState("Matthew");
  const [selectedChapter, setSelectedChapter] = useState(1);
  const [fontSize, setFontSize] = useState(16);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const chapterCount = getChapterCount(selectedBook);
  const verses = SAMPLE_VERSES[selectedBook] ?? [
    "1 In the beginning God created the heavens and the earth.",
    "2 The earth was without form, and void; and darkness was on the face of the deep.",
    "3 Then God said, 'Let there be light'; and there was light.",
    "4 And God saw the light, that it was good; and God divided the light from the darkness.",
  ];

  const filteredBooks = isSearching
    ? BIBLE_BOOKS.filter((b) => b.toLowerCase().includes(searchQuery.toLowerCase()))
    : BIBLE_BOOKS;

  const oldTestament = filteredBooks.filter((_, i) => BIBLE_BOOKS.indexOf(_) < 39);
  const newTestament = filteredBooks.filter((_, i) => BIBLE_BOOKS.indexOf(_) >= 39);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {view === "books" && (
        <View style={[styles.flex, { paddingTop: topPad }]}>
          <View style={styles.bookHeader}>
            <Text style={[styles.bookHeaderTitle, { color: colors.foreground }]}>Books</Text>
            <TouchableOpacity
              onPress={() => setIsSearching(!isSearching)}
              style={[styles.searchBtn, { backgroundColor: colors.muted }]}
            >
              <Feather name={isSearching ? "x" : "search"} size={18} color={colors.foreground} />
            </TouchableOpacity>
          </View>
          {isSearching && (
            <View style={[styles.searchInput, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="search" size={16} color={colors.mutedForeground} />
              <TextInput
                style={[styles.searchText, { color: colors.foreground }]}
                placeholder="Search books..."
                placeholderTextColor={colors.mutedForeground}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
              />
            </View>
          )}
          <View style={[styles.nkjvBadge, { backgroundColor: colors.primary + "15" }]}>
            <Text style={[styles.nkjvText, { color: colors.primary }]}>NKJV — New King James Version</Text>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            {oldTestament.length > 0 && (
              <View>
                <Text style={[styles.testamentLabel, { color: colors.mutedForeground }]}>
                  Old Testament
                </Text>
                {oldTestament.map((book) => (
                  <TouchableOpacity
                    key={book}
                    style={[styles.bookRow, { borderBottomColor: colors.border }]}
                    onPress={() => {
                      setSelectedBook(book);
                      setSelectedChapter(1);
                      setView("chapters");
                    }}
                  >
                    <Text style={[styles.bookName, { color: colors.foreground }]}>{book}</Text>
                    <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {newTestament.length > 0 && (
              <View>
                <Text style={[styles.testamentLabel, { color: colors.mutedForeground }]}>
                  New Testament
                </Text>
                {newTestament.map((book) => (
                  <TouchableOpacity
                    key={book}
                    style={[styles.bookRow, { borderBottomColor: colors.border }]}
                    onPress={() => {
                      setSelectedBook(book);
                      setSelectedChapter(1);
                      setView("chapters");
                    }}
                  >
                    <Text style={[styles.bookName, { color: colors.foreground }]}>{book}</Text>
                    <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
                  </TouchableOpacity>
                ))}
              </View>
            )}
            <View style={{ height: Platform.OS === "web" ? 34 + 84 : 100 }} />
          </ScrollView>
        </View>
      )}

      {view === "chapters" && (
        <View style={[styles.flex, { paddingTop: topPad }]}>
          <View style={styles.navBar}>
            <TouchableOpacity onPress={() => setView("books")}>
              <Feather name="arrow-left" size={24} color={colors.foreground} />
            </TouchableOpacity>
            <View style={styles.navCenter}>
              <Text style={[styles.navTitle, { color: colors.foreground }]}>{selectedBook}</Text>
              <View style={[styles.nkjvMini, { backgroundColor: colors.muted }]}>
                <Text style={[styles.nkjvMiniText, { color: colors.mutedForeground }]}>NKJV</Text>
              </View>
            </View>
            <View style={{ width: 24 }} />
          </View>
          <ScrollView contentContainerStyle={styles.chaptersGrid} showsVerticalScrollIndicator={false}>
            {Array.from({ length: chapterCount }, (_, i) => i + 1).map((ch) => (
              <TouchableOpacity
                key={ch}
                style={[
                  styles.chapterChip,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  selectedChapter === ch && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}
                onPress={() => {
                  setSelectedChapter(ch);
                  setView("reading");
                }}
              >
                <Text
                  style={[
                    styles.chapterChipText,
                    { color: colors.foreground },
                    selectedChapter === ch && { color: "#ffffff" },
                  ]}
                >
                  {ch}
                </Text>
              </TouchableOpacity>
            ))}
            <View style={{ height: Platform.OS === "web" ? 34 + 84 : 100, width: "100%" }} />
          </ScrollView>
        </View>
      )}

      {view === "reading" && (
        <View style={[styles.flex, { paddingTop: topPad }]}>
          <View style={styles.navBar}>
            <TouchableOpacity onPress={() => setView("chapters")}>
              <Feather name="arrow-left" size={24} color={colors.foreground} />
            </TouchableOpacity>
            <View style={styles.navCenter}>
              <Text style={[styles.navTitle, { color: colors.foreground }]}>
                {selectedBook} {selectedChapter}
              </Text>
              <View style={[styles.nkjvMini, { backgroundColor: colors.muted }]}>
                <Text style={[styles.nkjvMiniText, { color: colors.mutedForeground }]}>NKJV</Text>
              </View>
            </View>
            <View style={styles.fontControls}>
              <TouchableOpacity onPress={() => setFontSize((f) => Math.max(12, f - 2))}>
                <Text style={[styles.fontBtn, { color: colors.primary }]}>A-</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setFontSize((f) => Math.min(24, f + 2))}>
                <Text style={[styles.fontBtnLarge, { color: colors.primary }]}>A+</Text>
              </TouchableOpacity>
            </View>
          </View>
          <ScrollView
            contentContainerStyle={[
              styles.readingContent,
              { paddingBottom: Platform.OS === "web" ? 34 + 84 : 100 },
            ]}
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.bookTitle, { color: colors.foreground }]}>
              {selectedBook.toUpperCase()}
            </Text>
            {selectedBook === "Matthew" && selectedChapter === 1 && (
              <Text style={[styles.chapterSubtitle, { color: colors.mutedForeground }]}>
                The Genealogy of Jesus Christ
              </Text>
            )}
            {verses.map((verse, idx) => (
              <Text key={idx} style={[styles.verseText, { color: colors.foreground, fontSize }]}>
                {verse}
              </Text>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  bookHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  bookHeaderTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  searchBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  searchInput: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginHorizontal: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  searchText: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
  nkjvBadge: { marginHorizontal: 20, marginBottom: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, alignSelf: "flex-start" },
  nkjvText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  testamentLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 1,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  bookRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  bookName: { fontSize: 16, fontFamily: "Inter_400Regular" },
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  navCenter: { flexDirection: "row", alignItems: "center", gap: 8 },
  navTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  nkjvMini: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  nkjvMiniText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  chaptersGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 8,
    paddingTop: 8,
  },
  chapterChip: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  chapterChipText: { fontSize: 16, fontFamily: "Inter_500Medium" },
  fontControls: { flexDirection: "row", alignItems: "center", gap: 12 },
  fontBtn: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  fontBtnLarge: { fontSize: 18, fontFamily: "Inter_700Bold" },
  readingContent: { paddingHorizontal: 24, paddingTop: 8, gap: 12 },
  bookTitle: { fontSize: 22, fontFamily: "Inter_700Bold", textAlign: "center", marginBottom: 4 },
  chapterSubtitle: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", fontStyle: "italic", marginBottom: 8 },
  verseText: { fontFamily: "Inter_400Regular", lineHeight: 28 },
});
