import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type CompatibilityResult, compatibilityApi } from "../../lib/api";
import { useAuthStore } from "../../store/auth";
import { colors, fontSizes, radius, spacing } from "../../theme";

// ── Score arc visual ──────────────────────────────────────────────────────────
function ScoreDisplay({ score, label }: { score: number; label: string }) {
  const scoreColor =
    score >= 85 ? colors.success :
    score >= 70 ? colors.cyanGlow :
    score >= 55 ? colors.primaryGlow :
    score >= 40 ? colors.gold :
    colors.error;

  return (
    <View style={styles.scoreWrap}>
      <View style={[styles.scoreCircle, { borderColor: scoreColor }]}>
        <Text style={[styles.scoreNumber, { color: scoreColor }]}>{score}</Text>
        <Text style={styles.scorePercent}>/ 100</Text>
      </View>
      <Text style={[styles.scoreLabel, { color: scoreColor }]}>{label}</Text>
    </View>
  );
}

// ── Dimension row ─────────────────────────────────────────────────────────────
function DimensionCard({
  name,
  score,
  interpretation,
}: {
  name: string;
  score: number;
  interpretation: string;
}) {
  const [open, setOpen] = useState(false);
  const barColor =
    score >= 75 ? colors.success :
    score >= 55 ? colors.cyanGlow :
    colors.gold;

  return (
    <Pressable style={styles.dimensionCard} onPress={() => setOpen((o) => !o)}>
      <View style={styles.dimensionRow}>
        <Text style={styles.dimensionName}>{name}</Text>
        <Text style={styles.dimensionScore}>{score}</Text>
      </View>
      {/* Score bar */}
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${score}%` as any, backgroundColor: barColor }]} />
      </View>
      {open && (
        <Text style={styles.dimensionText}>{interpretation}</Text>
      )}
    </Pressable>
  );
}

// ── Result view ───────────────────────────────────────────────────────────────
function ResultView({ result }: { result: CompatibilityResult }) {
  const SIGN_DISPLAY: Record<string, string> = {
    aries: "Aries ♈", taurus: "Taurus ♉", gemini: "Gemini ♊",
    cancer: "Cancer ♋", leo: "Leo ♌", virgo: "Virgo ♍",
    libra: "Libra ♎", scorpio: "Scorpio ♏", sagittarius: "Sagittarius ♐",
    capricorn: "Capricorn ♑", aquarius: "Aquarius ♒", pisces: "Pisces ♓",
  };

  return (
    <>
      {/* Score */}
      <ScoreDisplay score={result.score} label={result.label} />

      {/* Summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryText}>{result.summary}</Text>
      </View>

      {/* Person profiles */}
      <View style={styles.profilesRow}>
        {[result.person_a, result.person_b].map((p) => (
          <View key={p.name} style={styles.profileChip}>
            <Text style={styles.profileSymbol}>{p.symbol}</Text>
            <Text style={styles.profileName}>{p.name}</Text>
            <Text style={styles.profileSign}>
              {SIGN_DISPLAY[p.sun_sign] ?? p.sun_sign}
            </Text>
            <Text style={styles.profileMeta}>
              Life Path {p.life_path} · {p.element}
            </Text>
          </View>
        ))}
      </View>

      {/* Dimensions — tap each to expand */}
      <Text style={styles.dimensionsLabel}>COMPATIBILITY BREAKDOWN</Text>
      {result.dimensions.map((d) => (
        <DimensionCard
          key={d.name}
          name={d.name}
          score={d.score}
          interpretation={d.interpretation}
        />
      ))}
    </>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function CompatibilityScreen() {
  const insets = useSafeAreaInsets();
  const token = useAuthStore((s) => s.token);

  const [partnerName, setPartnerName] = useState("");
  const [partnerDate, setPartnerDate] = useState("");
  const [dateError, setDateError] = useState("");

  const calc = useMutation({
    mutationFn: () => compatibilityApi.calculate(token!, partnerName, partnerDate),
  });

  const validateAndSubmit = () => {
    setDateError("");
    Keyboard.dismiss();

    if (!partnerName.trim()) return;

    // Basic date format check: YYYY-MM-DD
    if (!/^\d{4}-\d{2}-\d{2}$/.test(partnerDate)) {
      setDateError("Use format YYYY-MM-DD (e.g. 1995-08-23)");
      return;
    }

    calc.mutate();
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.container,
            { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.xl },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Compatibility</Text>
            <Text style={styles.subtitle}>
              Enter your partner's details to see how your cosmic profiles align
            </Text>
          </View>

          {/* Input form */}
          <View style={styles.formCard}>
            <Text style={styles.inputLabel}>Partner's Name</Text>
            <TextInput
              style={styles.input}
              value={partnerName}
              onChangeText={setPartnerName}
              placeholder="Their first name"
              placeholderTextColor={colors.textMuted}
              returnKeyType="next"
            />

            <Text style={styles.inputLabel}>Their Birth Date</Text>
            <TextInput
              style={[styles.input, dateError ? styles.inputError : null]}
              value={partnerDate}
              onChangeText={(t) => { setPartnerDate(t); setDateError(""); }}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textMuted}
              keyboardType="numbers-and-punctuation"
              returnKeyType="done"
              onSubmitEditing={validateAndSubmit}
            />
            {dateError ? (
              <Text style={styles.errorText}>{dateError}</Text>
            ) : null}

            <Pressable
              style={[styles.button, (!partnerName || !partnerDate) && styles.buttonDisabled]}
              onPress={validateAndSubmit}
              disabled={!partnerName || !partnerDate || calc.isPending}
            >
              {calc.isPending ? (
                <ActivityIndicator color={colors.textPrimary} />
              ) : (
                <Text style={styles.buttonText}>Calculate Compatibility</Text>
              )}
            </Pressable>
          </View>

          {/* Error */}
          {calc.isError && (
            <View style={styles.errorCard}>
              <Text style={styles.errorCardText}>
                {(calc.error as Error)?.message ?? "Something went wrong"}
              </Text>
            </View>
          )}

          {/* Result */}
          {calc.data?.data && <ResultView result={calc.data.data} />}
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  container: { paddingHorizontal: spacing.lg },

  header: { marginBottom: spacing.xl },
  title: {
    fontSize: fontSizes.xl,
    fontWeight: "bold",
    color: colors.textPrimary,
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  subtitle: { fontSize: fontSizes.sm, color: colors.textMuted, lineHeight: 20 },

  formCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  inputLabel: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    color: colors.textPrimary,
    fontSize: fontSizes.sm,
    marginBottom: spacing.md,
  },
  inputError: { borderColor: colors.error },
  errorText: { color: colors.error, fontSize: fontSizes.xs, marginTop: -spacing.sm, marginBottom: spacing.sm },

  button: {
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: "center",
    minHeight: 50,
    justifyContent: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: colors.textPrimary, fontWeight: "700", fontSize: fontSizes.md, letterSpacing: 0.5 },

  errorCard: {
    backgroundColor: colors.error + "22",
    borderWidth: 1,
    borderColor: colors.error + "44",
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorCardText: { color: colors.error, fontSize: fontSizes.sm },

  // ── Result styles ────────────────────────────────────────────────────────────
  scoreWrap: { alignItems: "center", marginBottom: spacing.lg, marginTop: spacing.sm },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
    backgroundColor: colors.bgCard,
  },
  scoreNumber: { fontSize: fontSizes.xxl, fontWeight: "bold", lineHeight: 48 },
  scorePercent: { fontSize: fontSizes.xs, color: colors.textMuted },
  scoreLabel: { fontSize: fontSizes.md, fontWeight: "700", letterSpacing: 1 },

  summaryCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  summaryText: { fontSize: fontSizes.sm, color: colors.textSecondary, lineHeight: 24 },

  profilesRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg },
  profileChip: {
    flex: 1,
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    alignItems: "center",
    gap: 4,
  },
  profileSymbol: { fontSize: 28 },
  profileName: { fontSize: fontSizes.sm, fontWeight: "700", color: colors.textPrimary },
  profileSign: { fontSize: fontSizes.xs, color: colors.cyanGlow },
  profileMeta: { fontSize: 10, color: colors.textMuted, textAlign: "center" },

  dimensionsLabel: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    letterSpacing: 2,
    marginBottom: spacing.sm,
    fontWeight: "700",
  },
  dimensionCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  dimensionRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: spacing.sm },
  dimensionName: { fontSize: fontSizes.sm, color: colors.textPrimary, fontWeight: "600" },
  dimensionScore: { fontSize: fontSizes.sm, color: colors.textMuted },
  barBg: { height: 4, backgroundColor: colors.border, borderRadius: 2, overflow: "hidden" },
  barFill: { height: 4, borderRadius: 2 },
  dimensionText: {
    marginTop: spacing.md,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    lineHeight: 22,
  },
});
