import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  CosmicButton,
  CosmicLoader,
  FadeUp,
  GlowingCard,
  PulsingFire,
  StarField,
} from "../../components/cosmic";
import { readingApi, userApi } from "../../lib/api";
import { useAuthStore } from "../../store/auth";
import { colors, fontSizes, radius, spacing } from "../../theme";

const SIGN_DISPLAY: Record<string, string> = {
  aries: "Aries ♈", taurus: "Taurus ♉", gemini: "Gemini ♊",
  cancer: "Cancer ♋", leo: "Leo ♌", virgo: "Virgo ♍",
  libra: "Libra ♎", scorpio: "Scorpio ♏", sagittarius: "Sagittarius ♐",
  capricorn: "Capricorn ♑", aquarius: "Aquarius ♒", pisces: "Pisces ♓",
};

// ── Tarot card widget ─────────────────────────────────────────────────────────
// The card chrome (bg + animated glow) comes from GlowingCard. We just render
// the inner content + handle the press to flip.
function TarotCard({ card }: { card: { name: string; symbol: string; message: string; keywords: string[] } }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <GlowingCard glowColor={colors.gold} style={styles.tarotCard}>
      <Pressable onPress={() => setFlipped((f) => !f)}>
        <View style={styles.tarotHeader}>
          <Text style={styles.tarotLabel}>Card of the Day</Text>
          <Text style={styles.tarotFlipHint}>{flipped ? "tap to close" : "tap to read"}</Text>
        </View>
        <View style={styles.tarotBody}>
          <Text style={styles.tarotSymbol}>{card.symbol}</Text>
          <View style={styles.tarotInfo}>
            <Text style={styles.tarotName}>{card.name}</Text>
            <View style={styles.tarotKeywords}>
              {card.keywords.slice(0, 3).map((k) => (
                <View key={k} style={styles.tarotKeyword}>
                  <Text style={styles.tarotKeywordText}>{k}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
        {flipped && (
          <FadeUp delay={0} duration={400} distance={8}>
            <Text style={styles.tarotMessage}>{card.message}</Text>
          </FadeUp>
        )}
      </Pressable>
    </GlowingCard>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, token } = useAuthStore();

  const daily = useQuery({
    queryKey: ["reading", "daily"],
    queryFn: () => readingApi.getDaily(token!),
    enabled: !!token && !!user?.is_onboarded,
    retry: false,
  });

  const streakQuery = useQuery({
    queryKey: ["streak"],
    queryFn: () => userApi.getStreak(token!),
    enabled: !!token && !!user?.is_onboarded,
    staleTime: 5 * 60 * 1000, // 5 min — doesn't change often
  });
  const streak = streakQuery.data?.data.streak ?? 0;

  const generate = useMutation({
    mutationFn: () => readingApi.generate(token!),
    onSuccess: () => daily.refetch(),
  });

  const reading = daily.data?.data ?? generate.data?.data;
  const isLoading = daily.isLoading || generate.isPending;
  const isRefreshing = daily.isFetching && !daily.isLoading;

  return (
    <View style={styles.root}>
      {/* Twinkling cosmic background — sits behind the scroll content */}
      <StarField count={70} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + spacing.lg, paddingBottom: spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => daily.refetch()}
            tintColor={colors.primary}
          />
        }
      >
        {/* Header */}
        <FadeUp delay={0}>
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.greeting}>Welcome back,</Text>
                <Text style={styles.name}>{user?.name}</Text>
              </View>
              {streak > 0 && (
                <View style={styles.streakBadge}>
                  <PulsingFire style={styles.streakFire} />
                  <Text style={styles.streakCount}>{streak}</Text>
                  <Text style={styles.streakLabel}>day{streak !== 1 ? "s" : ""}</Text>
                </View>
              )}
            </View>
          </View>
        </FadeUp>

        {/* Profile chips */}
        {reading ? (
          <FadeUp delay={120}>
            <View style={styles.chipsRow}>
              <Pressable
                style={styles.chip}
                onPress={() => router.push(`/(app)/zodiac/${reading.astro_profile.sun_sign}`)}
              >
                <Text style={styles.chipLabel}>Sun Sign</Text>
                <Text style={styles.chipValue}>
                  {SIGN_DISPLAY[reading.astro_profile.sun_sign] ?? reading.astro_profile.sun_sign}
                </Text>
              </Pressable>
              <Pressable
                style={styles.chip}
                onPress={() =>
                  router.push(`/(app)/number/${reading.num_profile.life_path}?type=life_path`)
                }
              >
                <Text style={styles.chipLabel}>Life Path</Text>
                <Text style={styles.chipValue}>{reading.num_profile.life_path}</Text>
              </Pressable>
              <View style={styles.chip}>
                <Text style={styles.chipLabel}>Personal Day</Text>
                <Text style={styles.chipValue}>{reading.personal_day}</Text>
              </View>
            </View>
          </FadeUp>
        ) : null}

        {/* Main content */}
        {isLoading ? (
          <View style={styles.loadingBox}>
            <CosmicLoader size={28} />
            <Text style={styles.loadingText}>Reading the cosmos…</Text>
          </View>
        ) : reading ? (
          <>
            {/* Tarot card of the day */}
            {reading.tarot_card && (
              <FadeUp delay={220}>
                <TarotCard card={reading.tarot_card} />
              </FadeUp>
            )}

            {/* Reading sections — staggered cascade */}
            {reading.sections.map((section, i) => (
              <FadeUp key={section.key} delay={340 + i * 110}>
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>{section.title}</Text>
                  <View style={styles.divider} />
                  {section.interpretations.map((text, j) => (
                    <Text key={j} style={styles.sectionText}>{text}</Text>
                  ))}
                </View>
              </FadeUp>
            ))}

            <Pressable
              style={styles.newReadingButton}
              onPress={() => generate.mutate()}
              disabled={generate.isPending}
            >
              <Text style={styles.newReadingText}>✦  New Reading</Text>
            </Pressable>
          </>
        ) : (
          <FadeUp delay={120}>
            <GlowingCard glowColor={colors.primary} style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>✦</Text>
              <Text style={styles.emptyTitle}>Your cosmic reading awaits</Text>
              <Text style={styles.emptySub}>
                We'll combine your astrology + numerology for a personalised insight
              </Text>
              <CosmicButton
                label="Generate My Reading"
                onPress={() => generate.mutate()}
                loading={generate.isPending}
                style={styles.generateButton}
              />
            </GlowingCard>
          </FadeUp>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  // Outer wrapper — solid bg so the stars have a black sky to twinkle on.
  root: { flex: 1, backgroundColor: colors.bg },
  // ScrollView itself stays transparent so the StarField shows between cards.
  scroll: { flex: 1, backgroundColor: "transparent" },
  container: { paddingHorizontal: spacing.lg },

  header: { marginBottom: spacing.xl },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greeting: { fontSize: fontSizes.sm, color: colors.textSecondary, letterSpacing: 1 },
  name: {
    fontSize: fontSizes.xl,
    fontWeight: "bold",
    color: colors.textPrimary,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  streakBadge: {
    backgroundColor: "#F9A96C18",
    borderWidth: 1,
    borderColor: "#F9A96C40",
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: "center",
    gap: 2,
  },
  streakFire: { fontSize: 20 },
  streakCount: {
    fontSize: fontSizes.lg,
    fontWeight: "bold",
    color: colors.gold,
    lineHeight: 22,
  },
  streakLabel: { fontSize: fontSizes.xs, color: colors.gold + "99", letterSpacing: 1 },

  chipsRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg },
  chip: {
    flex: 1,
    backgroundColor: colors.bgCard,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    alignItems: "center",
  },
  chipLabel: { fontSize: fontSizes.xs, color: colors.textMuted, letterSpacing: 1, marginBottom: 2 },
  chipValue: { fontSize: fontSizes.sm, color: colors.cyanGlow, fontWeight: "600" },

  loadingBox: { alignItems: "center", paddingVertical: spacing.xxl, gap: spacing.md },
  loadingText: { color: colors.textMuted, fontSize: fontSizes.sm },

  // ── Tarot card ──────────────────────────────────────────────────────────────
  // Bg + border come from GlowingCard. We only set padding + spacing here.
  tarotCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  tarotHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  tarotLabel: {
    fontSize: fontSizes.xs,
    color: colors.gold,
    letterSpacing: 2,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  tarotFlipHint: { fontSize: fontSizes.xs, color: colors.textMuted },
  tarotBody: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  tarotSymbol: { fontSize: 40 },
  tarotInfo: { flex: 1 },
  tarotName: {
    fontSize: fontSizes.lg,
    fontWeight: "bold",
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  tarotKeywords: { flexDirection: "row", gap: spacing.xs, flexWrap: "wrap" },
  tarotKeyword: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
  },
  tarotKeywordText: { fontSize: 10, color: colors.textMuted, letterSpacing: 0.5 },
  tarotMessage: {
    marginTop: spacing.md,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    lineHeight: 22,
    fontStyle: "italic",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },

  // ── Reading sections ────────────────────────────────────────────────────────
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
    marginBottom: spacing.sm,
    fontWeight: "700",
  },
  divider: { height: 1, backgroundColor: colors.border, marginBottom: spacing.md },
  sectionText: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.sm,
  },

  newReadingButton: { alignSelf: "center", paddingVertical: spacing.md },
  newReadingText: { color: colors.textMuted, fontSize: fontSizes.xs, letterSpacing: 2 },

  // Bg + border come from GlowingCard. Only inner layout here.
  emptyCard: {
    padding: spacing.xl,
    alignItems: "center",
    marginTop: spacing.xl,
  },
  emptyIcon: { fontSize: 36, color: colors.gold, marginBottom: spacing.md },
  emptyTitle: {
    fontSize: fontSizes.lg,
    fontWeight: "bold",
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  emptySub: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  generateButton: {
    minWidth: 220,
  },
});
