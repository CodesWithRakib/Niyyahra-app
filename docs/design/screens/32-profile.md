# SCR-32 — Profile

## 1. Screen ID and Name
- **Screen ID:** `SCR-32`
- **Screen Name:** Profile
- **Group:** H. Profile & Settings
- **Web Route:** `/profile`

## 2. Product Purpose
Provide a calm personal hub for identity (Guest or Signed-In), quick access to personal growth insights, saved bookmarks, backup/sync status, and preferences—without forcing social profiles or vanity badges.

## 3. Target User
Both Guest users managing local preferences and Authenticated users managing synced devices.

## 4. Entry Points
- Bottom Tab 5 (`Profile`) on Android & Mobile Web.
- Desktop Sidebar (`Profile`) or Top Header avatar pill.

## 5. Exit Points
- `Personal Insights` -> `SCR-33`.
- `Bookmarks & Notes` -> `SCR-18`.
- `Islamic Planners` -> `SCR-28` (`SCR-29`, `SCR-30`, `SCR-31`).
- `Settings` -> `SCR-34`.
- `Backup & Sync` -> `SCR-35`.
- `Privacy & About` -> `SCR-36`.

## 6. Information Hierarchy
1. **Identity Header:** Monogram avatar (initial letter or optional chosen emblem, no forced photo upload), Display Name (`"Guest"` or user's name), Email (if signed in), and concise Sync Status pill (`"Local Only"` vs `"Synced · 5m ago"` -> `SCR-35`).
2. **Quiet Journey Snapshot:** Single clean summary row (`"Quran 45% · Active Khatam"` -> `SCR-33` Insights).
3. **Navigation Directory (2 clean borderless grouped lists on `surface.primary` with generous spacing):**
   - *Personal:* `Personal Insights` (`SCR-33`), `Bookmarks & Notes` (`SCR-18`), `Islamic Calendar & Planners` (`SCR-28`).
   - *Preferences & Data:* `App Settings` (`SCR-34`), `Backup & Sync` (`SCR-35`), `Privacy & About` (`SCR-36`).

## 7. Detailed Layout Description
Quiet editorial directory on `bg.canvas`. Rejects social-media-style banner photos, follower counts, or gamified XP level bars. The identity header sits gracefully on canvas, followed by clean borderless `surface.primary` grouped navigation rows.

## 8. Component Placement
- Header: `ProfileIdentityBlock` (Initial monogram `56px` circle, Name, Sync status chip).
- Snapshot Strip: `SubtleMetricLinkRow` -> `SCR-33`.
- Directory Lists: `GroupedNavigationList` (`NavigationRow` items with `20px` Lucide icons and trailing chevrons).

## 9. Typography Rules
- Display Name: `headingLg` (`22px` SemiBold).
- List Row Labels: `bodyMd` (`15px` Medium).

## 10. Color and Surface Usage
- Monogram Circle: Borderless `brand.primary` circle (`#174B3B` Light / `#193B33` Dark with subtle `accent.tint` inner highlight) and warm parchment initials.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` grouped list containers, `#174B3B` monogram & links.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` grouped containers, `#D7BF87` accents & chevrons.

## 13. Primary Actions
- Open `Personal Insights` (`SCR-33`), `Settings` (`SCR-34`), or `Backup & Sync` (`SCR-35`).
- Edit local display name (for Home greeting `"As-salamu alaykum, [Name]"` — works offline even as Guest!).

## 14. Secondary Actions
- Sign in / Create account from the `"Local Only · Enable Backup"` prompt -> `SCR-35`.

## 15. Interactions and Gestures
- Tap display name or Edit icon -> clean inline/modal name editor.

## 16. Navigation Behavior
Root of Tab 5 (`Profile`).

## 17. Data Requirements
- Local SQLite `user_profile` (`display_name`, `is_authenticated`, `email`, `last_synced_at`) + summary counts from `quran_ayah_progress`.

## 18. Loading State
Immediate local SQLite read (`< 20ms`).

## 19. Empty State
Guest user sees welcoming `"Guest Companion"` header with zero nagging red warnings—just a calm option `"Sign in to back up across devices"` (`SCR-35`).

## 20. Error State
If auth session expired in background, shows calm amber status pill `"Sync paused — Tap to sign in again"` linking to `SCR-35`.

## 21. Offline State
100% functional offline; sync pill calmly indicates `"Offline — Local changes saved"`.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
No unnecessary camera/gallery permissions unless optional profile photo is added in future (v1.0 uses clean monogram initials!).

## 24. Mobile Web Behavior
Clean single-column navigation list.

## 25. Tablet Behavior
Centered `620px` editorial profile column.

## 26. Desktop Behavior
`760px` profile overview column alongside sidebar navigation.

## 27. Accessibility Requirements
- Each navigation row has clear label + hint (`"Backup and Sync, Local only"`).

## 28. Analytics Events
- `profile_viewed` (`auth_state: 'guest' | 'authenticated'`)

## 29. Acceptance Criteria
- [ ] Guest users can customize their greeting display name locally without signing in.
- [ ] Expired cloud auth session never locks out local Profile navigation.
- [ ] All 6 linked destinations (`SCR-18`, `SCR-28`, `SCR-33`, `SCR-34`, `SCR-35`, `SCR-36`) open cleanly.

## 30. Dependencies and Open Questions
- None.
