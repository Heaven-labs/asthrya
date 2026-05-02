import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CosmicButton, FadeUp, StarField } from "../../components/cosmic";
import { useOnboardingStore } from "../../store/onboarding";
import { colors, fontSizes, radius, spacing } from "../../theme";

export default function BirthDateScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const setBirthDate = useOnboardingStore((s) => s.setBirthDate);

  const defaultDate = new Date();
  defaultDate.setFullYear(defaultDate.getFullYear() - 25);
  const [date, setDate] = useState(defaultDate);

  const handleNext = () => {
    setBirthDate(date.toISOString().split("T")[0]);
    router.push("/(onboarding)/birth-time");
  };

  return (
    <View style={styles.root}>
      <StarField count={45} />
      <View style={[styles.container, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.progress}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>

        <View style={styles.content}>
          <FadeUp delay={0}>
            <Text style={styles.label}>Step 1 of 3</Text>
            <Text style={styles.title}>When were you born?</Text>
            <Text style={styles.subtitle}>The stars remember the exact moment</Text>
          </FadeUp>

          <FadeUp delay={200}>
            <View style={styles.pickerWrapper}>
              <DateTimePicker
                value={date}
                mode="date"
                display="spinner"
                onChange={(_, selected) => selected && setDate(selected)}
                maximumDate={new Date()}
                minimumDate={new Date(1920, 0, 1)}
                textColor={colors.textPrimary}
                themeVariant="dark"
                style={styles.picker}
              />
            </View>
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
});
