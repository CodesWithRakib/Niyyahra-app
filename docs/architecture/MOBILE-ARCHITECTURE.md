# NIYYAHRA — Mobile Application Architecture

**Document ID:** `ARCH-005`  
**Stack:** React Native + Expo SDK + Expo Router + TypeScript + `expo-sqlite`

---

## 1. Folder & Layer Structure (`apps/mobile`)
```text
apps/mobile/
├── app/                        # Expo Router file-based navigation
│   ├── (onboarding)/           # SCR-02..05
│   ├── (tabs)/                 # SCR-06 Home, SCR-14 Quran, SCR-09 Prayer, SCR-20 Amal, SCR-32 Profile
│   ├── prayer/                 # SCR-10..13
│   ├── quran/                  # SCR-15..19
│   ├── amal/                   # SCR-21..23
│   ├── knowledge/              # SCR-24..27
│   ├── planner/                # SCR-28..31
│   ├── settings/               # SCR-34..36
│   └── notifications.tsx       # SCR-08
├── src/
│   ├── db/                     # SqliteExecutor (expo-sqlite / node:sqlite tests), versioned FTS5 migrations, repositories
│   ├── services/               # Platform adapters (ExpoSecureTokenStore, API client factory, RTL policy, FoundationContext)
│   ├── theme/                  # MobileThemeProvider consuming @niyyahra/tokens/native (elevation: 0, zero borders)
│   └── components/             # ErrorBoundary and upcoming RN Component Library (TASK-11)
```

*(Note: Feature repositories, `AlarmScheduler`, `QiblaSensorService`, and `AudioPlaybackService` will be expanded during `TASK-11`–`TASK-15`.)*

## 2. Platform Abstraction for Future iOS Support
Every hardware or OS-specific capability sits behind a clean TypeScript interface under `src/services/`:
- `AlarmScheduler`: `v1.0` implements Android exact local notifications (`@notifee/react-native` / `expo-notifications` + exact alarm permission diagnostics); `v2.0` drops in iOS `UNUserNotificationCenter` implementation behind the exact same interface.
- `QiblaSensorService`: Reads `expo-sensors` Magnetometer + Accelerometer with tilt compensation and True North magnetic declination adapter.
- `AudioPlaybackService`: Uses `react-native-track-player` (or `expo-audio` foreground service) with Android MediaSession notification controls and background lock-screen controls.
- `SecureStorage`: Wraps `expo-secure-store` (Android Keystore now; iOS Keychain automatically in v2.0).

## 3. Cold-Start & Quran Scroll Optimization
1. **Pre-Bundled Starter SQLite Asset:** App ships with compressed starter `niyyahra-seed.db` (114 Surahs metadata, Uthmani Arabic Quran, core Bangla/English translation, starter Duas/Hadith, and 10k+ city gazetteer) copied on first launch (`< 400ms`), avoiding massive JSON parsing on launch!
2. **List Virtualization:** `SCR-15` Quran Reader and `SCR-14` / `SCR-24` / `SCR-26` libraries use `@shopify/flash-list` with pre-measured item types for smooth `>= 55 FPS` scrolling.
3. **Splash Sync:** `expo-splash-screen` remains visible only until SQLite seed/migration + font load finishes (`<= 2.0s`).
