import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getNumberMeaning, NumberType, TYPE_LABELS } from "../../../lib/numerology";
import { colors, fontSizes, radius, spacing } from "../../../theme";

const TYPE_COLOR: Record<NumberType, string> = {
  life_path: colors.primary,
  soul_urge: colors.cyanGlow,
  expression: colors.gold,
};

const TYPE_BG: Record<NumberType, string> = {
  life_path: "#E040A018",
  soul_urge: "#67E8F918",
  expression: "#F9A96C18",
};

export default function NumerologyDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { num, type = "life_path" } = useLocalSearchParams<{ num: string; type: string }>();

  const numInt = parseInt(num ?? "1", 10);
  const numType = (type as NumberType) ?? "life_path";
  const meaning = getNumberMeaning(numInt, numType);
  const accent = TYPE_COLOR[numType] ?? colors.primary;
  const accentBg = TYPE_BG[numType] ?? "#E040A018";

  if (!meaning) {
    return (
      <View style={[styles.notFound, { paddingTop: insets.top + spacing.xl }]}>
        <Text style={styles.notFoundText}>Number not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ color: accent, marginTop: spacing.md }}>← Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xxl },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Back button */}
      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Text style={[styles.backText, { color: accent }]}>← Back</Text>
      </Pressable>

      {/* Hero — large number + title */}
      <View style={[styles.hero, { backgroundColor: accentBg, borderColor: accent + "40" }]}>
        <Text style={[styles.bigNumber, { color: accent }]}>{meaning.number}</Text>
        <Text style={[styles.typeLabel, { color: accent + "CC" }]}>
          {TYPE_LABELS[numType].toUpperCase()}
        </Text>
        <Text style={styles.title}>{meaning.title}</Text>

        {/* Keywords */}
        <View style={styles.keywords}>
          {meaning.keywords.map((kw) => (
            <View key={kw} style={[styles.keyword, { borderColor: accent + "50" }]}>
              <Text style={[styles.keywordText, { color: accent }]}>{kw}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Overview */}
      <View style={styles.card}>
        <Text style={[styles.sectionLabel, { color: accent }]}>Overview</Text>
        <View style={[styles.divider, { backgroundColor: accent + "30" }]} />
        <Text style={styles.overviewText}>{meaning.overview}</Text>
      </View>

      {/* Strengths */}
      <View style={styles.card}>
        <Text style={[styles.sectionLabel, { color: colors.success }]}>Strengths</Text>
        <View style={[styles.divider, { backgroundColor: colors.success + "30" }]} />
        {meaning.strengths.map((s, i) => (
          <View key={i} style={styles.bulletRow}>
            <Text style={[styles.bullet, { color: colors.success }]}>◈</Text>
            <Text style={styles.bulletText}>{s}</Text>
          </View>
        ))}
      </View>

      {/* Challenges */}
      <View style={styles.card}>
        <Text style={[styles.sectionLabel, { color: colors.error }]}>Challenges</Text>
        <View style={[styles.divider, { backgroundColor: colors.error + "30" }]} />
        {meaning.challenges.map((c, i) => (
          <View key={i} style={styles.bulletRow}>
            <Text style={[styles.bullet, { color: colors.error }]}>◈</Text>
            <Text style={styles.bulletText}>{c}</Text>
          </View>
        ))}
      </View>

      {/* Purpose */}
      <View style={[styles.card, styles.purposeCard, { borderColor: accent + "50" }]}>
        <Text style={[styles.sectionLabel, { color: accent }]}>Purpose</Text>
        <View style={[styles.divider, { backgroundColor: accent + "30" }]} />
        <Text style={[styles.purposeText, { color: colors.textSecondary }]}>
          {meaning.purpose}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  container: { paddingHorizontal: spacing.lg },

  notFound: { flex: 1, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" },
  notFoundText: { color: colors.textMuted, fontSize: fontSizes.md },

  backButton: { marginBottom: spacing.md },
  backText: { fontSize: fontSizes.sm, fontWeight: "600", letterSpacing: 0.5 },

  hero: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  bigNumber: {
    fontSize: 96,
    fontWeight: "bold",
    lineHeight: 100,
    letterSpacing: -4,
  },
  typeLabel: {
    fontSize: fontSizes.xs,
    fontWeight: "700",
    letterSpacing: 3,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: fontSizes.xl,
    fontWeight: "bold",
    color: colors.textPrimary,
    letterSpacing: 0.5,
    marginBottom: spacing.md,
  },
  keywords: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    justifyContent: "center",
  },
  keyword: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  keywordText: { fontSize: fontSizes.xs, letterSpacing: 1 },

  card: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionLabel: {
    fontSize: fontSizes.xs,
    fontWeight: "700",
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: spacing.sm,
  },
  divider: { height: 1, marginBottom: spacing.md },
  overviewText: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  bulletRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.sm,
    alignItems: "flex-start",
  },
  bullet: { fontSize: 10, marginTop: 4 },
  bulletText: {
    flex: 1,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    lineHeight: 22,
  },

  purposeCard: { borderWidth: 1 },
  purposeText: {
    fontSize: fontSizes.sm,
    lineHeight: 24,
    fontStyle: "italic",
  },
});
