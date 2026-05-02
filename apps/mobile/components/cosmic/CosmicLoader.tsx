// Three glowing dots orbiting an invisible center — replaces ActivityIndicator
// when something is "reading the cosmos". Continuously rotates on the UI thread.

import { useEffect } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { colors } from "../../theme";

export function CosmicLoader({ size = 56 }: { size?: number }) {
  const angle = useSharedValue(0);

  useEffect(() => {
    angle.value = withRepeat(
      withTiming(360, { duration: 2200, easing: Easing.linear }),
      -1,
      false
    );
  }, [angle]);

  const radius = size / 2;

  // Each dot sits on the orbit. Trick: rotate first, then translate outward,
  // then rotate the dot back so it stays upright. We skip the "stay upright"
  // step since a tiny circle looks the same at any rotation.
  const dot1 = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${angle.value}deg` },
      { translateY: -radius },
    ] as unknown as ViewStyle["transform"],
  }));
  const dot2 = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${angle.value + 120}deg` },
      { translateY: -radius },
    ] as unknown as ViewStyle["transform"],
  }));
  const dot3 = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${angle.value + 240}deg` },
      { translateY: -radius },
    ] as unknown as ViewStyle["transform"],
  }));

  return (
    <View style={[styles.wrap, { width: size * 2, height: size * 2 }]}>
      <Animated.View
        style={[styles.dot, { backgroundColor: colors.primary, shadowColor: colors.primary }, dot1] as ViewStyle[]}
      />
      <Animated.View
        style={[styles.dot, { backgroundColor: colors.cyanGlow, shadowColor: colors.cyanGlow }, dot2] as ViewStyle[]}
      />
      <Animated.View
        style={[styles.dot, { backgroundColor: colors.gold, shadowColor: colors.gold }, dot3] as ViewStyle[]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    position: "absolute",
    width: 9,
    height: 9,
    borderRadius: 4.5,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 6,
  },
});
