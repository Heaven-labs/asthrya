// Root layout — wraps every single screen in the app.
// This is the right place to put "global" things:
//   - QueryClientProvider: powers all API calls via TanStack Query
//   - StatusBar: the bar at the top of the phone (time, battery, etc.)
//   - Notification setup: runs once when the app loads

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { setupNotifications } from "../lib/notifications";
import { useAuthStore } from "../store/auth";
import { colors } from "../theme";

const queryClient = new QueryClient();

function NotificationSetup() {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);

  // Run once when the user is logged in and onboarded
  useEffect(() => {
    if (token && user?.is_onboarded) {
      setupNotifications().catch(console.error);
    }
  }, [token, user?.is_onboarded]);

  return null; // renders nothing — just runs the side effect
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <NotificationSetup />
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.bg },
            animation: "fade",
          }}
        />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
