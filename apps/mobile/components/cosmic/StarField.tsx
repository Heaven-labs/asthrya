// Drifting/twinkling cosmic background.
// Each star is a tiny absolutely-positioned dot with its own twinkle cycle.
// Animations run on the UI thread via Reanimated, so 60+ stars cost ~zero JS.
//
// A small ShootingStar component also lives in here — every 6–15s it spawns
// a brief streak across the upper half of the sky.

import { useEffect, useMemo } from "react";
import { Dimensions, StyleSheet, View, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

const { width: W, height: H } = Dimensions.get("window");

// ─── Twinkling star ──────────────────────────────────────────────────────────

type StarSpec = {
  x: number;
  y: number;
  size: number;
  color: string;
  duration: number;
  delay: number;
  minOpacity: number;
};

function makeStars(count: number): StarSpec[] {
  const palette = ["#F8F6FF", "#F8F6FF", "#F8F6FF", "#67E8F9", "#F472B6"];
  return Array.from({ length: count }, () => {
    const big = Math.random() < 0.15;
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      size: big ? 2.4 + Math.random() * 1.6 : 1.2 + Math.random() * 1.2,
      color: palette[Math.floor(Math.random() * palette.length)]!,
      duration: 1500 + Math.random() * 3000,
      delay: Math.random() * 2500,
      minOpacity: 0.15 + Math.random() * 0.25,
    };
  });
}

function Star({ spec }: { spec: StarSpec }) {
  const opacity = useSharedValue(spec.minOpacity);

  useEffect(() => {
    opacity.value = withDelay(
      spec.delay,
      withRepeat(
        withTiming(1, {
          duration: spec.duration,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true
      )
    );
  }, [opacity, spec.delay, spec.duration]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          left: spec.x,
          top: spec.y,
          width: spec.size,
          height: spec.size,
          borderRadius: spec.size / 2,
          backgroundColor: spec.color,
        },
        style,
      ]}
    />
  );
}

// ─── Shooting star ───────────────────────────────────────────────────────────

function ShootingStar() {
  // x/y are the position; opacity fades the streak in then out.
  const x = useSharedValue(-200);
  const y = useSharedValue(80);
  const opacity = useSharedValue(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const run = () => {
      // Pick a fresh starting Y in the upper half of the sky.
      y.value = Math.random() * H * 0.55;
      x.value = -120;
      opacity.value = 0;

      // Travel diagonally across the screen.
      x.value = withTiming(W + 200, {
        duration: 1300,
        easing: Easing.out(Easing.quad),
      });
      opacity.value = withSequence(
        withTiming(0.9, { duration: 220 }),
        withDelay(500, withTiming(0, { duration: 450 }))
      );

      // Schedule the next streak randomly between 6s and 15s later.
      const next = 6000 + Math.random() * 9000;
      timer = setTimeout(run, 1300 + next);
    };

    timer = setTimeout(run, 3000); // initial delay so first streak doesn't fire on mount
    return () => clearTimeout(timer);
  }, [opacity, x, y]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { rotate: "18deg" },
    ] as unknown as ViewStyle["transform"],
  }));

  return <Animated.View style={[shootingStarStyles.streak, style]} />;
}

const shootingStarStyles = StyleSheet.create({
  streak: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 70,
    height: 1.6,
    backgroundColor: "#F8F6FF",
    borderRadius: 1,
    shadowColor: "#67E8F9",
    shadowOffset: { width: -14, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 6,
  },
});

// ─── StarField ───────────────────────────────────────────────────────────────

export function StarField({
  count = 60,
  shootingStars = true,
}: {
  count?: number;
  shootingStars?: boolean;
}) {
  const stars = useMemo(() => makeStars(count), [count]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
      {stars.map((s, i) => (
        <Star key={i} spec={s} />
      ))}
      {shootingStars && <ShootingStar />}
    </View>
  );
}
