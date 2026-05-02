import { Redirect, Tabs } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useAuthStore } from "../../store/auth";
import { colors, fontSizes, radius, spacing } from "../../theme";

// ── Tab icons (text-based — no icon library needed) ─────────────────────────
function TabIcon({
  symbol,
  focused,
}: {
  symbol: string;
  focused: boolean;
}) {
  return (
    <View style={styles.iconWrap}>
      <Text style={[styles.iconSymbol, focused && styles.iconSymbolActive]}>
        {symbol}
      </Text>
      {focused && <View style={styles.iconDot} />}
    </View>
  );
}

// ── Root layout for authenticated screens ────────────────────────────────────
// This wraps every screen inside (app)/ with:
//   1. Auth guard — redirects to sign-in if no token
//   2. Bottom tab bar — Home / History / Profile
//
// The reading/[id].tsx screen is intentionally NOT in the tab bar —
// it slides in on top as a full-screen modal via the nested Stack in home.
export default function AppLayout() {
  const token = useAuthStore((state) => state.token);

  if (!token) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.tabLabel,
        tabBarShowLabel: true,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Today",
          tabBarIcon: ({ focused }) => (
            <TabIcon symbol="✦" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="compatibility"
        options={{
          title: "Match",
          tabBarIcon: ({ focused }) => (
            <TabIcon symbol="♡" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: "History",
          tabBarIcon: ({ focused }) => (
            <TabIcon symbol="◎" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ focused }) => (
            <TabIcon symbol="◐" focused={focused} />
          ),
        }}
      />
      {/* reading/[id], zodiac/[sign], and number/[num] are screens but NOT tabs */}
      <Tabs.Screen
        name="reading/[id]"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="zodiac/[sign]"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="number/[num]"
        options={{ href: null }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.bgCard,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    height: 80,
    paddingBottom: 16,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: fontSizes.xs,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginTop: 2,
  },
  iconWrap: { alignItems: "center", gap: 4 },
  iconSymbol: {
    fontSize: 18,
    color: colors.textMuted,
  },
  iconSymbolActive: {
    color: colors.primary,
  },
  iconDot: {
    width: 4,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
});
