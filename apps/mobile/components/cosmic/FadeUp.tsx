// Entrance animation: fades in + rises a few pixels.
// Pass a `delay` to stagger a list of cards (each one appears slightly later
// than the previous → a graceful cascade instead of a wall of cards popping in).

import type { ReactNode } from "react";
import { useEffect } from "react";
import type { ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

type Props = {
  children: ReactNode;
  delay?: number;     // ms before animation starts
  distance?: number;  // px to translate up from
  duration?: number;  // ms for the animation itself
  style?: ViewStyle | ViewStyle[];
};

export function FadeUp({
  children,
  delay = 0,
  distance = 14,
  duration = 550,
  style,
}: Props) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withTiming(1, { duration, easing: Easing.out(Easing.cubic) })
    );
  }, [delay, duration, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * distance }],
  }));

  return (
    <Animated.View style={[animatedStyle, style as ViewStyle]}>
      {children}
    </Animated.View>
  );
}
