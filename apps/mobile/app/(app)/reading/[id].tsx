import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  CosmicLoader,
  FadeUp,
  GlowingCard,
  StarField,
} from "../../../components/cosmic";
import { readingApi } from "../../../lib/api";
import { useAuthStore } from "../../../store/auth";
import { colors, fontSizes, radius, spacing } from "../../../theme";

const SIGN_DISPLAY: Record<string, string> = {
  aries: "Aries ♈", taurus: "Taurus ♉", gemini: "Gemini ♊",
  cancer: "Cancer ♋", leo: "Leo ♌", virgo: "Virgo ♍",
  libra: "Libra ♎", scorpio: "Scorpio ♏", sagittarius: "Sagittarius ♐",
  capricorn: "Capricorn ♑", aquarius: "Aquarius ♒", pisces: "Pisces ♓",
};

export default function ReadingDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const token = useAuthStore((s) => s.token);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["reading", id],
    queryFn: () => readingApi.getById(token!, id),
    enabled: !!token && !!id,
  });

  const reading = data?.data;

  return (
    <View style={styles.root}>
      <StarField count={60} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <FadeUp delay={0} duration={500}>
          <Pressable style={styles.back} onPress={() => router.canGoBack() ? router.back() : router.replace("/(app)/history")}>
            <Text style={styles.backText}>‹ History</Text>
          </Pressable>
        </FadeUp>

        {isLoading ? (
          <View style={styles.center}>
            <CosmicLoader size={32} />
            <Text style={styles.loadingText}>Loading your reading…</Text>
          </View>
        ) : isError || !reading ? (
          <View style={styles.center}>
            <Text style={styles.errorText}>Could not load reading</Text>
          </View>
        ) : (
          <>
            <FadeUp delay={120} duration={700}>
              <GlowingCard glowColor={colors.primary} style={styles.headerCard}>
                <Text style={styles.headerTitle}>Your Cosmic Reading</Text>
                <View style={styles.chipsRow}>
                  <View style={styles.chip}>
                    <Text style={styles.chipLabel}>Sun Sign</Text>
                    <Text style={styles.chipValue}>
                      {SIGN_DISPLAY[reading.astro_profile.sun_sign] ?? reading.astro_profile.sun_sign}
                    </Text>
                  </View>
                  <View style={styles.chip}>
                    <Text style={styles.chipLabel}>Element</Text>
                    <Text style={styles.chipValue}>
                      {reading.astro_profile.element.charAt(0).toUpperCase() +
                        reading.astro_profile.element.slice(1)}
                    </Text>
                  </View>
                  <View style={styles.chip}>
                    <Text style={styles.chipLabel}>Ruler</Text>
                    <Text style={styles.chipValue}>{reading.astro_profile.ruling_planet}</Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.numRow}>
                  <View style={styles.numItem}>
                    <Text style={styles.numValue}>{reading.num_profile.life_path}</Text>
                    <Text style={styles.numLabel}>Life Path</Text>
                  </View>
                  <View style={styles.numItem}>
                    <Text style={styles.numValue}>{reading.num_profile.expression}</Text>
                    <Text style={styles.numLabel}>Expression</Text>
                  </View>
                  <View style={styles.numItem}>
                    <Text style={styles.numValue}>{reading.num_profile.soul_urge}</Text>
                    <Text style={styles.numLabel}>Soul Urge</Text>
                  </View>
                  <View style={styles.numItem}>
                    <Text style={[styles.numValue, { color: colors.gold }]}>{reading.personal_day}</Text>
                    <Text style={styles.numLabel}>Personal Day</Text>
                  </View>
                </View>
              </GlowingCard>
            </FadeUp>

            {reading.sections.map((section, i) => (
              <FadeUp key={section.key} delay={260 + i * 110} duration={650}>
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>{section.title}</Text>
                  <View style={styles.sectionDivider} />
                  {section.interpretations.map((text, j) => (
                    <Text key={j} style={styles.sectionText}>{text}</Text>
                  ))}
                </View>
              </FadeUp>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1, backgroundColor: "transparent" },
  container: { paddingHorizontal: spacing.lg },
  back: { marginBottom: spacing.md },
  backText: { color: colors.cyanGlow, fontSize: fontSizes.sm },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.md, paddingTop: spacing.xxl },
  loadingText: { color: colors.textMuted, fontSize: fontSizes.sm },
  errorText: { color: colors.error, fontSize: fontSizes.sm },

  headerCard: {
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  headerTitle: {
    fontSize: fontSizes.xs,
    color: colors.primaryGlow,
    letterSpacing: 2,
    textTransform: "uppercase",
    fontWeight: "700",
    marginBottom: spacing.md,
  },
  chipsRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.md },
  chip: {
    flex: 1,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    alignItems: "center",
  },
  chipLabel: { fontSize: 9, color: colors.textMuted, letterSpacing: 1, marginBottom: 2, textTransform: "uppercase" },
  chipValue: { fontSize: fontSizes.sm, color: colors.cyanGlow, fontWeight: "600" },
  divider: { height: 1, backgroundColor: colors.border, marginBottom: spacing.md },
  numRow: { flexDirection: "row", justifyContent: "space-around" },
  numItem: { alignItems: "center" },
  numValue: { fontSize: fontSizes.xl, fontWeight: "bold", color: colors.primary, lineHeight: 36 },
  numLabel: { fontSize: 9, color: colors.textMuted, letterSpacing: 1, textTransform: "uppercase" },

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
    marginBottom: spacing.sm,
  },
  sectionDivider: { height: 1, backgroundColor: colors.border, marginBottom: spacing.md },
  sectionText: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: spacing.sm,
  },
});
