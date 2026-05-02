// Notification system for Asthrya.
//
// Two jobs:
//   1. Request permission from the user (shown once, on first launch after login)
//   2. Schedule a daily local notification at 8am — "Your cosmic reading is ready"
//
// Why local notifications first?
//   Local notifications are scheduled ON the device — no server needed.
//   Push notifications (from a server) require a paid APNs certificate and a
//   notification service. For MVP we use local notifications to get the UX right,
//   and swap in server-side pushes in Phase 2.

import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// How the notification looks when it arrives
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: true,
  }),
});

// ── Permission ────────────────────────────────────────────────────────────────

/**
 * Request notification permission.
 * Returns true if granted, false otherwise.
 * On Android 13+ this shows a system dialog.
 * On iOS it also shows a system dialog.
 * Safe to call multiple times — won't re-prompt if already granted/denied.
 */
export async function requestPermission(): Promise<boolean> {
  // Notifications don't work on simulators for local scheduling (they do on real devices)
  // but we can still set them up — they just won't fire on sim.
  if (!Device.isDevice) {
    console.log("[notifications] Running on simulator — notifications won't fire");
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("daily-reading", {
      name: "Daily Reading",
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

// ── Daily reading reminder ────────────────────────────────────────────────────

const DAILY_NOTIF_ID = "asthrya-daily-reading";

/**
 * Schedule a repeating daily notification at 8am.
 * Cancels any existing one first so we don't stack up duplicates.
 *
 * Think of this like setting an alarm on your phone:
 *   - You set it once
 *   - It fires every day at the same time
 *   - Cancelling it removes it entirely
 */
export async function scheduleDailyReading(): Promise<void> {
  // Cancel existing so we don't get duplicates on re-login
  await Notifications.cancelScheduledNotificationAsync(DAILY_NOTIF_ID).catch(() => {});

  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_NOTIF_ID,
    content: {
      title: "Your cosmic reading is ready ✦",
      body: "The stars have aligned. Open Asthrya to see today's insight.",
      sound: false,
      data: { screen: "home" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 8,
      minute: 0,
    },
  });
}

/**
 * Cancel the daily reading notification.
 * Call this on sign-out so we stop reminding logged-out users.
 */
export async function cancelDailyReading(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(DAILY_NOTIF_ID).catch(() => {});
}

/**
 * Set up everything: request permission + schedule daily reminder.
 * Call once after the user completes onboarding or logs in.
 */
export async function setupNotifications(): Promise<void> {
  const granted = await requestPermission();
  if (granted) {
    await scheduleDailyReading();
    console.log("[notifications] Daily reading scheduled for 8am");
  }
}
