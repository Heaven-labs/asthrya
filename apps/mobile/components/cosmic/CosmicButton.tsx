// The "premium feel" CTA button.
// Three layers stacked: gradient base → travelling shimmer → label.
// Scale dips on press for tactile feedback.

import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type ViewStyle,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { colors, fontSizes, radius, spacing } from "../../theme";

type Props = {
  onPress: () => void;
  label: string;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  size?: "md" | "lg";
};

export function CosmicButton({
  onPress,
  label,
  loading,
  disabled,
  style,
  size = "lg",
}: Props) {
  const scale = useSharedValue(1);
  const shimmer = useSharedValue(0);

  // Shimmer travels left → right continuously, then resets.
  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 2800, easing: Easing.inOut(Easing.cubic) }),
      -1,
      false
    );
  }, [shimmer]);

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  // Translate from -100px (off the left edge) to +400px (off the right edge).
  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: -100 + shimmer.value * 500 },
      { skewX: "-22deg" },
    ] as unknown as ViewStyle["transform"],
  }));

  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      onPressIn={() => {
        scale.value = withTiming(0.97, { duration: 100 });
      }}
      onPressOut={() => {
        scale.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.quad) });
      }}
      style={style}
    >
      <Animated.View style={[styles.wrap, isDisabled && styles.disabled, scaleStyle]}>
        <LinearGradient
          colors={[colors.primaryDim, colors.primary, colors.primaryGlow]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.gradient, size === "md" && styles.gradientMd]}
        >
          {/* Travelling sheen — sits above the gradient, below the label */}
          <Animated.View style={[styles.shimmer, shimmerStyle]} pointerEvents="none" />

          {loading ? (
            <ActivityIndicator color={colors.textPrimary} />
          ) : (
            <Text style={[styles.label, size === "md" && styles.labelMd]}>{label}</Text>
          )}
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.md,
    overflow: "hidden", // clips the shimmer to the button shape
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 16,
    elevation: 6,
  },
  disabled: {
    opacity: 0.5,
  },
  gradient: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 52,
  },
  gradientMd: {
    paddingVertical: spacing.sm + 2,
    minHeight: 42,
  },
  shimmer: {
    position: "absolute",
    top: -10,
    bottom: -10,
    width: 60,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  label: {
    color: colors.textPrimary,
    fontSize: fontSizes.md,
    fontWeight: "700",
    letterSpacing: 1,
  },
  labelMd: {
    fontSize: fontSizes.sm,
    letterSpacing: 0.8,
  },
});
