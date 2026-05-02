import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CosmicButton, FadeUp, StarField } from "../../components/cosmic";
import { userApi } from "../../lib/api";
import { useAuthStore } from "../../store/auth";
import { useOnboardingStore } from "../../store/onboarding";
import { colors, fontSizes, radius, spacing } from "../../theme";

export default function BirthPlaceScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const setUser = useAuthStore((s) => s.setUser);
  const { birthDate, birthTime, reset } = useOnboardingStore();

  const [birthPlace, setBirthPlace] = useState("");
  const [error, setError] = useState("");

  const updateMutation = useMutation({
    mutationFn: () =>
      userApi.updateBirthData(token!, {
        birth_date: birthDate,
        birth_time: birthTime || undefined,
        birth_place: birthPlace,
      }),
    onSuccess: (response) => {
      setUser(response.data);
      reset();
      router.replace("/(app)/home");
    },
    onError: (err: Error) => {
      setError(err.message);
    },
  });

  const handleComplete = () => {
    setError("");
    if (!birthPlace.trim()) {
      setError("Please enter your birth city");
      return;
    }
    updateMutation.mutate();
  };

  return (
    <View style={styles.root}>
      <StarField count={45} />
      <KeyboardAvoidingView
        style={[styles.container, { paddingBottom: insets.bottom + spacing.lg }]}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.progress}>
          <View style={[styles.dot, styles.dotDone]} />
          <View style={[styles.dot, styles.dotDone]} />
          <View style={[styles.dot, styles.dotActive]} />
        </View>

        <View style={styles.content}>
          <FadeUp delay={0}>
            <Text style={styles.label}>Step 3 of 3</Text>
            <Text style={styles.title}>Where were you born?</Text>
            <Text style={styles.subtitle}>The earth beneath your first breath</Text>
          </FadeUp>

          <FadeUp delay={200}>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TextInput
              style={styles.input}
              value={birthPlace}
              onChangeText={setBirthPlace}
              placeholder="City, Country"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleComplete}
            />
            <Text style={styles.hint}>e.g. Mumbai, India · New York, USA</Text>
          </FadeUp>
        </View>

        <CosmicButton
          label="Begin My Journey"
          onPress={handleComplete}
          loading={updateMutation.isPending}
        />
      </KeyboardAvoidingView>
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
    marginBottom: spacing.xl,
  },
  errorText: {
    color: colors.error,
    fontSize: fontSizes.sm,
    marginBottom: spacing.md,
    backgroundColor: "#FF4D6D18",
    padding: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: "#FF4D6D40",
  },
  input: {
    backgroundColor: colors.bgCard,
    color: colors.textPrimary,
    fontSize: fontSizes.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hint: { color: colors.textMuted, fontSize: fontSizes.sm, marginTop: spacing.sm },
});
