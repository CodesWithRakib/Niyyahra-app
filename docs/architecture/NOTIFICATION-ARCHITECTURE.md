# NIYYAHRA — Notification & Background Execution Architecture

**Document ID:** `ARCH-012`  
**Related:** [SCR-08 Notifications Center](../design/screens/08-notifications-center.md), [SCR-13 Prayer Settings](../design/screens/13-prayer-settings.md)

---

## 1. Platform Reality Check: Android vs. Web
> [!IMPORTANT]
> Android and Web do **not** have identical background execution capabilities. NIYYAHRA designs explicitly for each platform's OS constraints rather than promising unreliable Web background Adhan alarms.

| Capability | Android (`v1.0`) | Web / Mobile Web (`v1.0`) | Future iOS (`v2.0` Design Readiness) |
| :--- | :--- | :--- | :--- |
| **Exact Prayer Time Alarms & Adhan** | **Full Support:** Rolling 7-day local `AlarmManager` exact triggers (`@notifee/react-native` / native Expo module) + dedicated Android Notification Channels (`Adhan High Priority`, `Gentle Chime`, `Silent Reminder`). | **Not Supported Reliably:** Browsers throttle/kill background timers & disallow exact offline audio alarms. Offers in-tab/PWA Web Notification API reminders when active + honest note recommending Android app. | Supported via `UNCalendarNotificationTrigger` (max 64 pending local notifications -> 10-day rolling window). |
| **Boot / Timezone Change Rescheduling** | `BOOT_COMPLETED`, `TIMEZONE_CHANGED`, and `TIME_SET` broadcast receivers re-compute and re-schedule the 7-day prayer alarm window automatically! | Recomputes on tab focus. | Re-scheduled on app foreground & background app refresh. |
| **Custom Adhan Sound** | Bundled `.mp3/.ogg` channel resources inside `res/raw/` mapped to Notification Channels (`SCR-13`). | Web Audio beep/chime only when tab open. | `.caf` bundled sound (`<= 30s` iOS APNs/local limit). |
| **Remote Push (Optional)** | FCM (strictly for opt-in announcements/Ramadan starts—never required for daily prayer times!). | Optional Web Push API (VAPID) if opted in. | APNs via FCM/Expo. |

---

## 2. Android OEM Battery Optimization & Permission Resilience
1. **Rolling 7-Day Schedule Window:** Avoids hitting Android's `AlarmManager` pending-intent limits while keeping alarms accurate if the user doesn't open the app for a week.
2. **Permission Matrix (`Android 12–15`):**
   - `POST_NOTIFICATIONS` (Android 13+): Requested thoughtfully in `SCR-05` / `SCR-13`.
   - `SCHEDULE_EXACT_ALARM` / `USE_EXACT_ALARM` (Android 12+): Checked by `AlarmHealthCheck` in `SCR-13`; if denied, falls back to inexact work/alarms and surfaces a calm `"Tap to allow Exact Alarms for timely Adhan"` banner.
   - **OEM Battery Saver Guidance:** `SCR-13` provides a quiet device-specific hint (`"Some devices pause background alarms unless battery optimization is set to Unrestricted"`).
3. **In-App Inbox Sync (`SCR-08`):** Every fired or scheduled local prayer alert and curated Daily Hadith highlight writes a clean row into `in_app_notifications` locally.
