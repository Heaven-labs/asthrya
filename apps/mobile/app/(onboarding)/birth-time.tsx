import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CosmicButton, FadeUp, StarField } from "../../components/cosmic";
import { useOnboardingStore } from "../../store/onboarding";
import { colors, fontSizes, radius, spacing } from "../../theme";

export default function BirthTimeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const setBirthTime = useOnboardingStore((s) => s.setBirthTime);

  const [time, setTime] = useState(new Date());
  const [skipped, setSkipped] = useState(false);

  const handleNext = () => {
    if (!skipped) {
      const h = String(time.getHours()).padStart(2, "0");
      const m = String(time.getMinutes()).padStart(2, "0");
      setBirthTime(`${h}:${m}`);
    } else {
      setBirthTime("");
    }
    router.push("/(onboarding)/birth-place");
  };

  return (
    <View style={styles.root}>
      <StarField count={45} />
      <View style={[styles.container, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.progress}>
          <View style={[styles.dot, styles.dotDone]} />
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
        </View>

        <View style={styles.content}>
          <FadeUp delay={0}>
            <Text style={styles.label}>Step 2 of 3</Text>
            <Text style={styles.title}>At what time?</Text>
            <Text style={styles.subtitle}>The exact moment sharpens your reading</Text>
          </FadeUp>

          <FadeUp delay={200}>
            {skipped ? (
              <View style={styles.skippedBox}>
                <Text style={styles.skippedText}>
                  No problem — we'll work with your birth date alone
                </Text>
              </View>
            ) : (
              <View style={styles.pickerWrapper}>
                <DateTimePicker
                  value={time}
                  mode="time"
                  display="spinner"
                  onChange={(_, selected) => selected && setTime(selected)}
                  textColor={colors.textPrimary}
                  themeVariant="dark"
                  style={styles.picker}
                />
              </View>
            )}

            <Pressable onPress={() => setSkipped((s) => !s)} style={styles.skipButton}>
              <Text style={styles.skipText}>
                {skipped ? "I know my birth time" : "I don't know my birth time"}
              </Text>
            </Pressable>
          </FadeUp>
        </View>

        <CosmicButton label="Continue" onPress={handleNext} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl + spacing.lg,
    paddingBottom: spacing.xxl,
  },
  progress: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.xxl },
  dot: {
    width: 8, height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.border,
  },
  dotActive: { backgroundColor: colors.primary, width: 28 },
  dotDone: { backgroundColor: colors.primaryMuted, width: 28 },
  content: { flex: 1, justifyContent: "center" },
  label: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: fontSizes.xl,
    fontWeight: "bold",
    color: colors.textPrimary,
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: fontSizes.md,
    color: colors.textSecondary,
    marginBottom: spacing.xxl,
  },
  pickerWrapper: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  picker: { height: 200 },
  skippedBox: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    height: 200,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.lg,
  },
  skippedText: {
    color: colors.textMuted,
    fontSize: fontSizes.md,
    textAlign: "center",
    lineHeight: 24,
  },
  skipButton: { marginTop: spacing.lg, alignSelf: "center" },
  skipText: { color: colors.cyanGlow, fontSize: fontSizes.sm },
});
