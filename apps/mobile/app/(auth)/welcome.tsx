import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CosmicButton, FadeUp, StarField } from "../../components/cosmic";
import { colors, fontSizes, radius, spacing } from "../../theme";

const FEATURES = [
  {
    symbol: "✦",
    title: "Daily Cosmic Reading",
    desc: "Astrology + numerology combined into one personalised insight, every day.",
  },
  {
    symbol: "☸",
    title: "Tarot Card of the Day",
    desc: "A Major Arcana card drawn for you each morning, with a message that cuts through noise.",
  },
  {
    symbol: "♡",
    title: "Compatibility",
    desc: "See how your cosmic profile aligns with anyone — element synergy, modality, and soul path.",
  },
  {
    symbol: "◎",
    title: "Reading History",
    desc: "Every reading saved. Watch your patterns across weeks and months.",
  },
];

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={styles.root}>
      <StarField count={80} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <FadeUp delay={0} duration={900}>
          <View style={styles.hero}>
            <Text style={styles.wordmark}>ASTHRYA</Text>
            <Text style={styles.tagline}>Your daily cosmic guide</Text>
            <View style={styles.orb} />
          </View>
        </FadeUp>

        {/* Feature list — staggered cascade */}
        <View style={styles.features}>
          {FEATURES.map((f, i) => (
            <FadeUp key={f.title} delay={300 + i * 130}>
              <View style={styles.featureRow}>
                <View style={styles.featureIcon}>
                  <Text style={styles.featureSymbol}>{f.symbol}</Text>
                </View>
                <View style={styles.featureText}>
                  <Text style={styles.featureTitle}>{f.title}</Text>
                  <Text style={styles.featureDesc}>{f.desc}</Text>
                </View>
              </View>
            </FadeUp>
          ))}
        </View>

        {/* CTAs */}
        <FadeUp delay={900}>
          <View style={styles.ctas}>
            <CosmicButton
              label="Begin Your Journey"
              onPress={() => router.push("/(auth)/sign-up")}
            />

            <Pressable
              style={styles.secondaryButton}
              onPress={() => router.push("/(auth)/sign-in")}
            >
              <Text style={styles.secondaryButtonText}>I already have an account</Text>
            </Pressable>
          </View>

          <Text style={styles.fine}>
            Astrology · Numerology · Tarot · Compatibility
          </Text>
        </FadeUp>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  // Outer wrapper holds the StarField + the scroll content as siblings.
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1, backgroundColor: "transparent" },
  container: { paddingHorizontal: spacing.lg },

  hero: { alignItems: "center", marginBottom: spacing.xxl, marginTop: spacing.lg },

  wordmark: {
    fontSize: 44,
    fontWeight: "bold",
    color: colors.textPrimary,
    letterSpacing: 10,
    marginBottom: spacing.sm,
  },
  tagline: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    letterSpacing: 3,
    textTransform: "uppercase",
    marginBottom: spacing.xl,
  },

  // Decorative glow orb
  orb: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.primary,
    opacity: 0.12,
    // Creates a soft glow bloom
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 60,
  },

  features: {
    gap: spacing.lg,
    marginBottom: spacing.xxl,
  },
  featureRow: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "flex-start",
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  featureSymbol: { fontSize: fontSizes.md, color: colors.primaryGlow },
  featureText: { flex: 1 },
  featureTitle: {
    fontSize: fontSizes.md,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: 3,
  },
  featureDesc: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    lineHeight: 20,
  },

  ctas: { gap: spacing.sm, marginBottom: spacing.lg },
  secondaryButton: {
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryButtonText: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
  },

  fine: {
    textAlign: "center",
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    letterSpacing: 1.5,
  },
});
