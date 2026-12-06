# SCR-35 — Backup & Sync

## 1. Screen ID and Name
- **Screen ID:** `SCR-35`
- **Screen Name:** Backup & Sync
- **Group:** H. Profile & Settings
- **Web Route:** `/settings/sync`

## 2. Product Purpose
Give users optional, transparent cloud backup and multi-device synchronization for their personal worship data (bookmarks, notes, prayer/Qaza logs, routines, Khatam/Ramadan plans, preferences)—while also providing portable local JSON export for users who want zero cloud accounts.

## 3. Target User
Users upgrading phones, using both Android and Desktop Web, or backing up personal data locally.

## 4. Entry Points
- `SCR-32` (Profile) -> `Backup & Sync` or `"Sign in to sync"`.
- `SCR-34` (Settings) -> `Backup & Sync`.
- `SCR-02` (Welcome) -> `"Already backed up? Restore"`.
- Sync error banner -> `SCR-35`.

## 5. Exit Points
- Back -> `SCR-32` / `SCR-34` (or `SCR-06` if restoring during Welcome flow).
- `Privacy & Account Deletion` -> `SCR-36`.

## 6. Information Hierarchy
1. **Top Bar:** `Backup & Sync`.
2. **State-Driven Hero Block:**
   - **If Guest (Unauthenticated):** Calm invitation `"Keep your faith journey backed up across Android & Web"` + clear explanation of *what* syncs (Bookmarks, Notes, Prayer/Qaza logs, Routines, Planners) + **Sign In / Create Account** (`Continue with Google`, `Continue with Email`) + quiet note `"Optional — NIYYAHRA works completely without an account."`
   - **If Authenticated:** Sync health indicator (`"All data synced · Today, 10:30 AM"` or `"3 local changes waiting"`), Signed-in account email + `Sign Out` button, **Sync Now** CTA, Auto-Sync on Wi-Fi/Cellular toggle, and Connected Devices / Active Sessions summary.
3. **Local Portable Backup Section (Available to ALL users, even Guests!):**
   - `Export Personal Data (JSON)` — downloads/shares a clean, human-readable archive of bookmarks, notes, routines, and logs.
   - `Import Local Backup (JSON)` — restores from a previously exported NIYYAHRA JSON file with preview confirmation!

## 7. Detailed Layout Description
Focused trust-building screen on `bg.canvas` with `surface.primary` status container. Zero dark patterns—explains clearly what is backed up, handles initial guest-to-account merge transparently, and gives even non-signed-in users full local JSON export ownership!

## 8. Component Placement
- Header: `StackHeader` (`Backup & Sync`).
- Auth / Sync Hero: `SurfaceContainer` (`SyncStatusIcon`, Status headline, `PrimaryButton("Sync Now")` or `AuthButtons`, last synced timestamp).
- Sync Scope List: `SyncItemSummaryRow` (shows local item counts: e.g., `14 Bookmarks · 3 Notes · 42 Prayer Logs`).
- Local Export Section: `ActionRow("Export Backup File")` + `ActionRow("Import Backup File")`.

## 9. Typography Rules
- Sync Timestamp & Item Counts: `bodySm` `tabular-nums`.

## 10. Color and Surface Usage
- Healthy Sync: `status.successBg` + `status.successText` subtle pill.
- Pending / Conflict Warning: `status.warningBg` + `status.warningText`.
- Sync Error: `status.errorBg` + `status.errorText` with actionable retry details.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` sync card, `#174B3B` primary CTA & healthy indicator.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` sync card, `#D7BF87` primary CTA, `#8FD4B4` healthy status.

## 13. Primary Actions
- **Guest:** Sign in via Email OTP / Password or Google OAuth -> triggers initial deterministic merge (`mergeLocalGuestData()`).
- **Authenticated:** Tap **Sync Now** -> runs delta pull + outbox push (`SYNCHRONIZATION-STRATEGY.md`).
- **All Users:** Export / Import local JSON backup.

## 14. Secondary Actions
- Toggle `"Sync on Wi-Fi only"`.
- Sign Out (`"Keep local data on this device"` vs `"Remove personal logs from this device"` clear prompt!).

## 15. Interactions and Gestures
- During Guest -> Authenticated sign-in on a device that already has cloud data AND local guest data: automatically merges non-destructively (keeps union of bookmarks/notes, sums Qaza event deltas, uses latest `updated_at` per prayer-day record).

## 16. Navigation Behavior
If entered from `SCR-02` (`Restore Backup`), signing in & completing initial sync transitions cleanly to `SCR-06` (Home Dashboard) with onboarding marked complete if cloud preferences exist!

## 17. Data Requirements
- Backend Auth endpoints (`/auth/google`, `/auth/email/request-otp`, `/auth/email/verify`) + Sync endpoints (`/sync/pull`, `/sync/push`).
- Local SQLite `sync_outbox` + `sync_cursors`.

## 18. Loading State
Progress indicator inside `Sync Now` (`"Syncing 12 changes..."`) without locking out Back navigation.

## 19. Empty State
Guest with 0 personal logs yet still sees Local Export info and optional Sign-In cleanly.

## 20. Error State
- Network error: `"Sync paused — unable to reach server. Your local changes remain safely saved on this device."` + `Retry`.
- Invalid JSON import file: `"Selected file is not a valid NIYYAHRA backup archive."`

## 21. Offline State
Displays `"Offline — Changes saved locally and will sync automatically when connected"` with `Sync Now` disabled cleanly; **Local Export to device storage still works 100% offline!**

## 22. Permission-Denied State
Not applicable (uses Android Storage Access Framework `expo-document-picker` / `expo-sharing` without broad storage permissions).

## 23. Android-Specific Behavior
Uses `expo-secure-store` for refresh tokens; `expo-sharing` / SAF for saving JSON backup cleanly.

## 24. Mobile Web Behavior
Browser OAuth redirect / Email OTP; browser file download (`niyyahra-backup-YYYY-MM-DD.json`).

## 25. Tablet Behavior
Centered `600px` column.

## 26. Desktop Behavior
`720px` centered backup & device sync management console.

## 27. Accessibility Requirements
- Sync state changes announced politely (`aria-live="polite"`).

## 28. Analytics Events
- `auth_signin_completed` (`provider: 'email' | 'google'`)
- `sync_completed` (`direction: 'merge' | 'delta'`, `success: boolean`)
- `local_backup_exported`

## 29. Acceptance Criteria
- [ ] Guest users can export and import a full JSON backup offline without an account.
- [ ] Signing in never silently wipes existing local guest bookmarks or prayer logs.
- [ ] Signing out gives explicit choice to retain or clear local device data.
- [ ] Expired refresh tokens pause sync gracefully without losing local outbox items.

## 30. Dependencies and Open Questions
- Confirm v1.0 auth providers (`Email OTP + Google OAuth` recommended for minimal password friction; Apple Sign-In added in v2.0 iOS).
