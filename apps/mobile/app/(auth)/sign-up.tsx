import { useMutation } from "@tanstack/react-query";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { CosmicButton, FadeUp, StarField } from "../../components/cosmic";
import { authApi } from "../../lib/api";
import { useAuthStore } from "../../store/auth";
import { colors, fontSizes, radius, spacing } from "../../theme";

export default function SignUpScreen() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const registerMutation = useMutation({
    mutationFn: () => authApi.register(email, name, password),
    onSuccess: (response) => {
      setAuth(response.data.token, response.data.user);
      router.replace("/");
    },
    onError: (err: Error) => {
      setError(err.message);
    },
  });

  const handleSignUp = () => {
    setError("");
    if (!name || !email || !password) {
      setError("Please fill in all fields");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    registerMutation.mutate();
  };

  return (
    <View style={styles.root}>
      <StarField count={50} />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <FadeUp delay={0} duration={800}>
            <View style={styles.header}>
              <Text style={styles.title}>Asthrya</Text>
              <Text style={styles.subtitle}>Begin your cosmic journey</Text>
            </View>
          </FadeUp>

          <FadeUp delay={250}>
            <View style={styles.form}>
              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="Your name"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="words"
                  autoCorrect={false}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="your@email.com"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password</Text>
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Min. 8 characters"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry
                />
              </View>

              <CosmicButton
                label="Create Account"
                onPress={handleSignUp}
                loading={registerMutation.isPending}
                style={styles.button}
              />
            </View>
          </FadeUp>

          <FadeUp delay={500}>
            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <Link href="/(auth)/sign-in" asChild>
                <Pressable>
                  <Text style={styles.footerLink}>Sign in</Text>
                </Pressable>
              </Link>
            </View>
          </FadeUp>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: "transparent" },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: "center",
    paddingVertical: spacing.xxl,
  },
  header: { alignItems: "center", marginBottom: spacing.xxl },
  title: {
    fontSize: fontSizes.huge,
    fontWeight: "bold",
    color: colors.textPrimary,
    letterSpacing: 5,
  },
  subtitle: {
    fontSize: fontSizes.md,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    letterSpacing: 1.5,
  },
  form: { gap: spacing.md },
  errorText: {
    color: colors.error,
    fontSize: fontSizes.sm,
    textAlign: "center",
    backgroundColor: "#FF4D6D18",
    padding: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: "#FF4D6D40",
  },
  inputGroup: { gap: spacing.xs },
  label: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  input: {
    backgroundColor: colors.bgCard,
    color: colors.textPrimary,
    fontSize: fontSizes.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  button: {
    marginTop: spacing.sm,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: spacing.xl,
  },
  footerText: { color: colors.textMuted, fontSize: fontSizes.sm },
  footerLink: { color: colors.cyanGlow, fontSize: fontSizes.sm, fontWeight: "600" },
});
