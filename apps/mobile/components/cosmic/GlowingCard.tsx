// A card with a slowly pulsing glow — the visual hint that this content
// is "alive" or special. Used for the daily reading + tarot card of the day.

import type { ReactNode } from "react";
import { useEffect } from "react";
import { StyleSheet, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { colors, radius } from "../../theme";

type Props = {
  children: ReactNode;
  style?: ViewStyle | ViewStyle[];
  glowColor?: string;
  intensity?: number; // 0..1 — peak shadow opacity
  duration?: number;  // ms for one half-cycle
};

export function GlowingCard({
  children,
  style,
  glowColor = colors.primary,
  intensity = 0.85,
  duration = 2400,
}: Props) {
  const t = useSharedValue(0.25);

  useEffect(() => {
    t.value = withRepeat(
      withTiming(intensity, {
        duration,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true
    );
  }, [t, intensity, duration]);

  // iOS uses shadow*. Android uses elevation. Animate both for parity.
  const animatedStyle = useAnimatedStyle(() => ({
    shadowOpacity: t.value,
    shadowRadius: 6 + t.value * 18,
    elevation: 4 + t.value * 12,
  }));

  return (
    <Animated.View
      style={[
        styles.base,
        {
          shadowColor: glowColor,
          borderColor: glowColor + "44", // ~27% alpha hex suffix
        },
        animatedStyle,
        style as ViewStyle,
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 0 },
  },
});
