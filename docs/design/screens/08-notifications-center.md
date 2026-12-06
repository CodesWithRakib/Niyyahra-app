# SCR-08 — Notifications Center

## 1. Screen ID and Name
- **Screen ID:** `SCR-08`
- **Screen Name:** Notifications Center
- **Group:** B. Home & Dashboard
- **Web Route:** `/notifications`

## 2. Product Purpose
Provide a quiet, chronological inbox for prayer time alerts, curated Daily Hadith/Ayah highlights, seasonal Ramadan/Khatam reminders, and sync notices—without noisy promotional spam.

## 3. Target User
Users reviewing missed reminders or tapping through to daily content and settings.

## 4. Entry Points
- `SCR-06` (Home Dashboard) -> Notification bell icon.
- Desktop Web top header -> Notification bell popover/route.
- OS Notification tap (when deep-linked to inbox).

## 5. Exit Points
- Prayer reminder item -> `SCR-09` (Prayer Times) or `SCR-10` (Prayer Tracker).
- Daily Hadith item -> `SCR-27` (Hadith Details).
- Ramadan/Khatam reminder -> `SCR-29` / `SCR-30`.
- Sync alert -> `SCR-35` (Backup & Sync).
- Top right gear icon -> `SCR-13` / `SCR-34` (Notification Preferences).

## 6. Information Hierarchy
1. Top Bar (`Notifications` + `Mark all read` + Settings shortcut).
2. Segmented Filter Chips (`All`, `Prayers`, `Knowledge & Planners`, `System`).
3. Chronological notification rows grouped by `Today`, `Yesterday`, `Earlier`.
4. Quiet `Clear Read` footer or overflow action.

## 7. Detailed Layout Description
Clean editorial inbox list on `bg.canvas` separated by generous vertical spacing (`12px` gaps, zero borders). Unread items show a small `6px` `brand.primary` / `accent.decorative` dot on the leading edge and subtle `surface.primary` tonal fill; read items sit quietly on `bg.canvas`.

## 8. Component Placement
- Header: `StackHeader` + `TextButton(Mark all read)` + `IconButton(Settings)`.
- Filter Strip: `FilterChipRow` (`All`, `Reminders`, `Updates`).
- List: `NotificationRow` (Category icon, Title, 1–2 line summary, relative timestamp, unread dot).

## 9. Typography Rules
- Unread Title: `bodyMd` SemiBold (`text.primary`).
- Read Title: `bodyMd` Regular (`text.secondary`).
- Timestamp: `bodySm` (`text.secondary`).

## 10. Color and Surface Usage
- Unread dot: `brand.primary` (`#174B3B` Light / `#D7BF87` Dark); zero loud red notification badges.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` unread row tint, `#192D25` ink.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` unread row tint, `#F3EBDC` ink.

## 13. Primary Actions
- Tap any notification row -> marks item read and deep-links cleanly to the target screen.
- Tap `Mark all read`.

## 14. Secondary Actions
- Filter by category; swipe-to-dismiss on Android or click `Dismiss` icon on Web.
- Open notification preferences (`SCR-13` / `SCR-34`).

## 15. Interactions and Gestures
- Swipe left on mobile row reveals subtle `Dismiss` action (with `Undo` toast).

## 16. Navigation Behavior
Marks item read immediately upon tap prior to pushing destination route.

## 17. Data Requirements
- Local SQLite table `in_app_notifications` populated by local prayer scheduler events, curated content sync notices, and optional FCM/Web push messages (when enabled).

## 18. Loading State
Immediate local SQLite list; `< 30ms`.

## 19. Empty State
Quiet centered state: `"You're all caught up"` + subtitle `"Prayer reminders, daily Hadith highlights, and planner notes will appear quietly here."` + CTA `Configure Reminders` (`SCR-13`).

## 20. Error State
Inline retry if local DB query fails.

## 21. Offline State
Displays all locally generated prayer and planner notifications offline; clearly notes if remote announcements couldn't refresh.

## 22. Permission-Denied State
If OS notifications are blocked at device level, shows a single calm top notice banner: `"Device prayer notifications are paused in Android settings"` with an `Open Settings` action (dismissible).

## 23. Android-Specific Behavior
Syncs unread state when user dismisses OS shade notification or opens app via notification tap.

## 24. Mobile Web Behavior
Full-page route `/notifications`.

## 25. Tablet Behavior
Centered `640px` inbox list.

## 26. Desktop Behavior
Accessible both as `/notifications` full editorial list (`720px`) and quick dropdown preview from header bell.

## 27. Accessibility Requirements
- Unread state announced via text (`"Unread: Dhuhr Adhan in 15 minutes"`), not solely via dot color.
- Swipe actions have keyboard/button `Dismiss` equivalents.

## 28. Analytics Events
- `notification_inbox_opened`
- `notification_item_clicked` (`type`)

## 29. Acceptance Criteria
- [ ] Every notification links to a valid screen with zero dead links.
- [ ] OS permission-denied state surfaces actionable non-intrusive guidance.
- [ ] Local prayer alerts appear accurately even when offline.

## 30. Dependencies and Open Questions
- Confirm retention window for auto-pruning read notifications locally (proposed: `30 days`).
