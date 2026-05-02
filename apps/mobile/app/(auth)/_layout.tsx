import { Stack } from "expo-router";

// Layout for all auth screens (sign-in, sign-up).
// Just a Stack navigator — screens slide in from the right.
export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }} />
  );
}
