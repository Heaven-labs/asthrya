import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { useAuthStore } from "../store/auth";
import { colors } from "../theme";

export default function Index() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  // AsyncStorage always loads in < 100ms in practice.
  // We wait 300ms as a safe buffer, then proceed regardless.
  // This avoids depending on Zustand v5's internal hydration API.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(timer);
  }, []);

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!token) return <Redirect href="/(auth)/welcome" />;
  if (!user?.is_onboarded) return <Redirect href="/(onboarding)/birth-date" />;
  return <Redirect href="/(app)/home" />;
}
