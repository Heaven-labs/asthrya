// Tiny scale-pulse on the streak fire emoji. Makes the badge feel alive
// without being distracting (~6% scale change, slow 1.4s cycle).

import { useEffect } from "react";
import { Text, type TextStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

export function PulsingFire({ style }: { style?: TextStyle }) {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(
      withTiming(1.12, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
  }, [scale]);

  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animated}>
      <Text style={style}>🔥</Text>
    </Animated.View>
  );
}
