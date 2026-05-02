import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { userApi } from "../../lib/api";
import { useAuthStore } from "../../store/auth";
import { colors, fontSizes, radius, spacing } from "../../theme";

// ── Zodiac emoji map ──────────────────────────────────────────────────────────
const ZODIAC_BY_BIRTHDAY: Record<string, string> = {};

function getZodiacEmoji(birthDate: string) {
  if (!birthDate) return "✦";
  const [, monthStr, dayStr] = birthDate.split("-");
  const m = parseInt(monthStr, 10);
  const d = parseInt(dayStr, 10);
  const signs = [
    { sign: "♑", end: [1, 19] },
    { sign: "♒", end: [2, 18] },
    { sign: "♓", end: [3, 20] },
    { sign: "♈", end: [4, 19] },
    { sign: "♉", end: [5, 20] },
    { sign: "♊", end: [6, 20] },
    { sign: "♋", end: [7, 22] },
    { sign: "♌", end: [8, 22] },
    { sign: "♍", end: [9, 22] },
    { sign: "♎", end: [10, 22] },
    { sign: "♏", end: [11, 21] },
    { sign: "♐", end: [12, 21] },
  ];
  for (const { sign, end } of signs) {
    if (m < end[0] || (m === end[0] && d <= end[1])) return sign;
  }
  return "♑";
}

// ── Row component ─────────────────────────────────────────────────────────────
function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value || "—"}</Text>
    </View>
  );
}

// ── Edit birth data form ──────────────────────────────────────────────────────
function EditForm({
  initial,
  onSave,
  onCancel,
  isPending,
}: {
  initial: { date: string; time: string; place: string };
  onSave: (d: string, t: string, p: string) => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const [date, setDate] = useState(initial.date);
  const [time, setTime] = useState(initial.time);
  const [place, setPlace] = useState(initial.place);

  return (
    <View style={styles.editForm}>
      <Text style={styles.editTitle}>Update Birth Data</Text>

      <Text style={styles.inputLabel}>Birth Date (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        value={date}
        onChangeText={setDate}
        placeholder="1998-07-14"
        placeholderTextColor={colors.textMuted}
        keyboardType="numbers-and-punctuation"
      />

      <Text style={styles.inputLabel}>Birth Time (HH:MM) — optional</Text>
      <TextInput
        style={styles.input}
        value={time}
        onChangeText={setTime}
        placeholder="08:30"
        placeholderTextColor={colors.textMuted}
        keyboardType="numbers-and-punctuation"
      />

      <Text style={styles.inputLabel}>Birth Place</Text>
      <TextInput
        style={styles.input}
        value={place}
        onChangeText={setPlace}
        placeholder="Mumbai, India"
        placeholderTextColor={colors.textMuted}
      />

      <View style={styles.editButtons}>
        <Pressable style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
        <Pressable
          style={styles.saveButton}
          onPress={() => onSave(date, time, place)}
          disabled={isPending}
        >
          {isPending ? (
            <ActivityIndicator color={colors.textPrimary} />
          ) : (
            <Text style={styles.saveText}>Save</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

// ── Profile screen ────────────────────────────────────────────────────────────
export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, token, clearAuth, setUser } = useAuthStore();
  const [editing, setEditing] = useState(false);

  const update = useMutation({
    mutationFn: (data: {
      birth_date: string;
      birth_time?: string;
      birth_place: string;
    }) => userApi.updateBirthData(token!, data),
    onSuccess: (res) => {
      setUser(res.data);
      setEditing(false);
    },
    onError: () => {
      Alert.alert("Error", "Could not save changes. Try again.");
    },
  });

  const handleSave = (date: string, time: string, place: string) => {
    if (!date || !place) {
      Alert.alert("Required", "Birth date and place are required.");
      return;
    }
    update.mutate({ birth_date: date, birth_time: time, birth_place: place });
  };

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: clearAuth },
    ]);
  };

  const zodiac = getZodiacEmoji(user?.birth_date ?? "");

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.xl,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Avatar + name */}
      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{zodiac}</Text>
        </View>
        <Text style={styles.userName}>{user?.name}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
        <View style={styles.tierBadge}>
          <Text style={styles.tierText}>{user?.tier?.toUpperCase()}</Text>
        </View>
      </View>

      {/* Birth data card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Cosmic Profile</Text>
          {!editing && (
            <Pressable onPress={() => setEditing(true)}>
              <Text style={styles.editLink}>Edit</Text>
            </Pressable>
          )}
        </View>

        {editing ? (
          <EditForm
            initial={{
              date: user?.birth_date ?? "",
              time: user?.birth_time ?? "",
              place: user?.birth_place ?? "",
            }}
            onSave={handleSave}
            onCancel={() => setEditing(false)}
            isPending={update.isPending}
          />
        ) : (
          <>
            <View style={styles.divider} />
            <InfoRow label="Birth Date" value={user?.birth_date ?? ""} />
            <InfoRow label="Birth Time" value={user?.birth_time ?? ""} />
            <InfoRow label="Birth Place" value={user?.birth_place ?? ""} />
          </>
        )}
      </View>

      {/* Account section */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Account</Text>
        <View style={styles.divider} />
        <InfoRow label="Email" value={user?.email ?? ""} />
        <InfoRow label="Member Since" value="2026" />
      </View>

      {/* Sign out */}
      <Pressable style={styles.signOutButton} onPress={handleSignOut}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </Pressable>

      <Text style={styles.version}>Asthrya v0.1.0 · Phase 1</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  container: { paddingHorizontal: spacing.lg },

  avatarSection: { alignItems: "center", marginBottom: spacing.xl },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: radius.full,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.borderBright,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  avatarText: { fontSize: 36 },
  userName: {
    fontSize: fontSizes.xl,
    fontWeight: "bold",
    color: colors.textPrimary,
    letterSpacing: 0.5,
  },
  userEmail: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    marginTop: 4,
    marginBottom: spacing.sm,
  },
  tierBadge: {
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  tierText: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    letterSpacing: 2,
  },

  card: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    letterSpacing: 2,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  editLink: { fontSize: fontSizes.sm, color: colors.cyanGlow },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.xs,
  },
  rowLabel: { fontSize: fontSizes.sm, color: colors.textMuted },
  rowValue: { fontSize: fontSizes.sm, color: colors.textPrimary, fontWeight: "500" },

  // Edit form
  editForm: { marginTop: spacing.md },
  editTitle: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  inputLabel: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.bgInput ?? colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    color: colors.textPrimary,
    fontSize: fontSizes.sm,
    marginBottom: spacing.md,
  },
  editButtons: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    alignItems: "center",
  },
  cancelText: { color: colors.textMuted, fontSize: fontSizes.sm },
  saveButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.sm,
    alignItems: "center",
    minHeight: 38,
    justifyContent: "center",
  },
  saveText: { color: colors.textPrimary, fontSize: fontSizes.sm, fontWeight: "700" },

  signOutButton: {
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
    marginTop: spacing.md,
  },
  signOutText: { color: colors.error, fontSize: fontSizes.sm, fontWeight: "600" },

  version: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: spacing.xl,
    letterSpacing: 1,
  },
});
