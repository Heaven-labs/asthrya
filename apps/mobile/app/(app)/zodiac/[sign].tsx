import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { zodiacApi } from "../../../lib/api";
import { colors, fontSizes, radius, spacing } from "../../../theme";

const ELEMENT_COLOR: Record<string, string> = {
  fire: "#FF6B35",
  earth: "#2DD4BF",
  air: colors.cyanGlow,
  water: "#818CF8",
};

function Pill({ text, color }: { text: string; color?: string }) {
  return (
    <View style={[styles.pill, color ? { borderColor: color + "44" } : {}]}>
      <Text style={[styles.pillText, color ? { color } : {}]}>{text}</Text>
    </View>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.divider} />
      {items.map((item, i) => (
        <View key={i} style={styles.listRow}>
          <Text style={styles.bullet}>◆</Text>
          <Text style={styles.listText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

export default function ZodiacDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { sign } = useLocalSearchParams<{ sign: string }>();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["zodiac", sign],
    queryFn: () => zodiacApi.getSign(sign),
    enabled: !!sign,
    staleTime: Infinity, // zodiac data never changes — cache forever
  });

  const info = data?.data;
  const elementColor = info ? ELEMENT_COLOR[info.element.toLowerCase()] : colors.cyanGlow;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xl },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Pressable
        style={styles.back}
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/(app)/home"))}
      >
        <Text style={styles.backText}>‹ Back</Text>
      </Pressable>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : isError || !info ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>Could not load zodiac info</Text>
        </View>
      ) : (
        <>
          {/* Hero */}
          <View style={styles.hero}>
            <Text style={styles.symbol}>{info.symbol}</Text>
            <Text style={styles.signName}>{info.sign}</Text>
            <Text style={styles.dates}>{info.dates}</Text>

            <View style={styles.metaRow}>
              <View style={[styles.metaBadge, { borderColor: elementColor + "66" }]}>
                <Text style={[styles.metaBadgeText, { color: elementColor }]}>
                  {info.element} · {info.modality}
                </Text>
              </View>
              <View style={styles.metaBadge}>
                <Text style={styles.metaBadgeText}>Ruled by {info.ruling_planet}</Text>
              </View>
            </View>
          </View>

          {/* Keywords */}
          <View style={styles.keywordsCard}>
            <Text style={styles.sectionTitle}>Keywords</Text>
            <View style={styles.divider} />
            <View style={styles.pills}>
              {info.keywords.map((k) => (
                <Pill key={k} text={k} color={elementColor} />
              ))}
            </View>
          </View>

          <Section title="Strengths" items={info.strengths} />
          <Section title="Challenges" items={info.challenges} />

          {/* Compatibility */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Most Compatible With</Text>
            <View style={styles.divider} />
            <View style={styles.pills}>
              {info.compatible_with.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => router.replace(`/(app)/zodiac/${s.toLowerCase()}`)}
                >
                  <Pill text={s} color={colors.primaryGlow} />
                </Pressable>
              ))}
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  container: { paddingHorizontal: spacing.lg },
  back: { marginBottom: spacing.md },
  backText: { color: colors.cyanGlow, fontSize: fontSizes.sm },
  center: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: spacing.xxl },
  errorText: { color: colors.error, fontSize: fontSizes.sm },

  hero: { alignItems: "center", marginBottom: spacing.xl },
  symbol: { fontSize: 72, marginBottom: spacing.sm },
  signName: {
    fontSize: fontSizes.xxl,
    fontWeight: "bold",
    color: colors.textPrimary,
    letterSpacing: 2,
  },
  dates: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    letterSpacing: 1,
    marginTop: 4,
    marginBottom: spacing.md,
  },
  metaRow: { flexDirection: "row", gap: spacing.sm, flexWrap: "wrap", justifyContent: "center" },
  metaBadge: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  metaBadgeText: { fontSize: fontSizes.xs, color: colors.textSecondary, letterSpacing: 1 },

  keywordsCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSizes.xs,
    color: colors.primaryGlow,
    letterSpacing: 2,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  pill: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  pillText: { fontSize: fontSizes.xs, color: colors.textSecondary, letterSpacing: 0.5 },
  listRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.sm, alignItems: "flex-start" },
  bullet: { fontSize: 8, color: colors.primaryGlow, marginTop: 5 },
  listText: { flex: 1, fontSize: fontSizes.sm, color: colors.textSecondary, lineHeight: 22 },
});
