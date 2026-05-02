import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type ReadingListItem, readingApi } from "../../lib/api";
import { useAuthStore } from "../../store/auth";
import { colors, fontSizes, radius, spacing } from "../../theme";

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function ReadingCard({
  item,
  onPress,
}: {
  item: ReadingListItem;
  onPress: () => void;
}) {
  const preview = item.sections?.[0]?.title ?? "Reading";
  const sectionCount = item.sections?.length ?? 0;

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.cardTop}>
        <Text style={styles.cardDate}>{formatDate(item.created_at)}</Text>
        <Text style={styles.cardArrow}>›</Text>
      </View>
      <Text style={styles.cardPreview}>{preview}</Text>
      <Text style={styles.cardMeta}>{sectionCount} sections</Text>
    </Pressable>
  );
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const token = useAuthStore((s) => s.token);

  const { data, isLoading } = useQuery({
    queryKey: ["readings", "list"],
    queryFn: () => readingApi.list(token!),
    enabled: !!token,
  });

  const readings = data?.data.readings ?? [];

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + spacing.lg },
      ]}
    >
      <Text style={styles.title}>Reading History</Text>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : readings.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyIcon}>✦</Text>
          <Text style={styles.emptyText}>No readings yet</Text>
          <Text style={styles.emptySub}>
            Generate your first reading from the Today tab
          </Text>
        </View>
      ) : (
        <FlatList
          data={readings}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <ReadingCard
              item={item}
              onPress={() => router.push(`/(app)/reading/${item.id}`)}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.lg,
  },
  title: {
    fontSize: fontSizes.xl,
    fontWeight: "bold",
    color: colors.textPrimary,
    letterSpacing: 0.5,
    marginBottom: spacing.lg,
  },
  list: { paddingBottom: spacing.xl },
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.xs,
  },
  cardDate: { fontSize: fontSizes.sm, color: colors.textMuted, letterSpacing: 0.5 },
  cardArrow: { fontSize: fontSizes.md, color: colors.textMuted },
  cardPreview: {
    fontSize: fontSizes.md,
    color: colors.textPrimary,
    fontWeight: "600",
    marginBottom: 4,
  },
  cardMeta: { fontSize: fontSizes.xs, color: colors.textMuted, letterSpacing: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  emptyIcon: { fontSize: 36, color: colors.gold },
  emptyText: {
    fontSize: fontSizes.md,
    color: colors.textPrimary,
    fontWeight: "600",
  },
  emptySub: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    textAlign: "center",
  },
});
