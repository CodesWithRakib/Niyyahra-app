# SCR-17 — Quran Audio Player

## 1. Screen ID and Name
- **Screen ID:** `SCR-17`
- **Screen Name:** Quran Audio Player
- **Group:** D. Quran
- **Web Route:** `/quran/audio` (plus persistent bottom mini-bar across app)

## 2. Product Purpose
Deliver calm, reliable Quran recitation playback with trusted reciter selection, memorization repeat loops, playback speed controls, sleep timer, and offline Surah download management.

## 3. Target User
Commuters listening to Quran, learners practicing memorization/pronunciation, and elders listening offline.

## 4. Entry Points
- Global Mini Audio Bar (docked on `SCR-06`, `SCR-14`, `SCR-15`, etc.) -> Tap bar to expand.
- `SCR-15` (Quran Reader) -> Play Surah button.
- Android Media Notification / Lock Screen control -> Tap opens `SCR-17`.

## 5. Exit Points
- Minimize Chevron -> collapses smoothly back to persistent Mini Audio Bar on calling screen.
- `Open in Reader` -> navigates to `SCR-15` at currently playing Surah/Ayah.

## 6. Information Hierarchy
1. **Top Bar:** Minimize chevron, `"Now Reciting"`, Offline Download status/toggle, `Open in Reader` shortcut.
2. **Editorial Recitation Focal Area:** Clean typographic display (Arabic Surah calligraphy + Surah title + Reciter name & style, e.g., *Mishary Rashid Alafasy · Murattal* — avoiding noisy landscape photos or album art tropes; optional subtle waveform/progress arc).
3. **Scrubber & Time:** Current elapsed time / total Surah duration (`tabular-nums`), draggable seek bar.
4. **Primary Transport Controls:** Previous Surah/Ayah | Rewind 10s | Large Play/Pause | Forward 10s | Next Surah/Ayah.
5. **Utility Strip:** `Reciter Selector` | `Playback Speed (0.75x–1.5x)` | `Repeat / Loop (None, Ayah, Surah, Range)` | `Sleep Timer (15m, 30m, End of Surah)` | `Download Queue`.

## 7. Detailed Layout Description
Quiet full-screen modal sheet on Android & Mobile Web; docked floating mini-bar + expandable drawer/page on Desktop Web. Uses deep botanical calm (`bg.canvas` or `#102E28` serene listening mode option) with generous spacing around transport controls so fingers never miss buttons.

## 8. Component Placement
- Header: `ModalHeader` (Minimize down-arrow + `Download` icon + `Open Reader` button).
- Centerpiece: `SurahCalligraphyBadge` + `Title` + `ReciterChip` (tappable to change reciter).
- Timeline: `AudioScrubberSlider` (`tabular-nums` timestamps).
- Controls: `TransportBar` (`Prev`, `-10s`, `Play/Pause` `64px` primary circle, `+10s`, `Next`).
- Bottom Utility Row: 4 clean icon+label pills (`Speed`, `Repeat`, `Timer`, `Downloads`).

## 9. Typography Rules
- Surah Arabic Name: `Amiri` (`32px`).
- Timestamps: `bodySm` (`tabular-nums`).

## 10. Color and Surface Usage
- Play/Pause primary circle: `brand.primary` (`#174B3B` Light / `#D7BF87` Dark) with `brand.onPrimary` icon.
- Active Repeat/Timer/Downloaded pill uses `accent.tint` + `brand.primary` text.

## 11. Light Theme Behavior
`#F5F1E8` background, `#FFFCF5` central player surface, `#174B3B` scrubber fill & Play button.

## 12. Dark Theme Behavior
`#102E28` background, `#193B33` player surface, `#D7BF87` scrubber fill & Play button.

## 13. Primary Actions
- Play / Pause, Seek, Skip Surah/Ayah.
- Download active Surah (or batch-download Juz/Full Quran via Download Manager sheet) for offline playback.

## 14. Secondary Actions
- Switch Reciter (maintains current Surah/Ayah position seamlessly!).
- Configure Repeat Loop (e.g., repeat Surah or Ayah `3x`, `5x`, `Infinite` for Hifz review).
- Set Sleep Timer (`15 min`, `30 min`, `45 min`, `End of current Surah`).

## 15. Interactions and Gestures
- Swipe down on player header minimizes back to Mini Audio Bar.
- Android audio focus handling: automatically pauses during incoming phone calls or when another navigation/voice app takes transient focus, and pauses if Bluetooth headphones disconnect (`AUDIO_BECOMING_NOISY`).

## 16. Navigation Behavior
Audio playback lives in a global background player service (`expo-av` / `react-native-track-player` on Android; HTML5 `<audio>` MediaSession provider on Web) so navigating across `Home`, `Prayer`, `Amal` never interrupts recitation.

## 17. Data Requirements
- Reciter & audio manifest from `content_reciters` + `content_audio_tracks` (CDN MP3/OPUS URLs + file size + SHA-256 checksum).
- Local SQLite `audio_downloads` + file-system cache (`FileSystem.documentDirectory` on Android).

## 18. Loading State
Buffering spinner inside Play/Pause button while streaming first chunk (`< 1s` target on CDN).

## 19. Empty State
If user opens `/quran/audio` with no active track yet: displays clean Reciter + Quick-Start Surah list (`Al-Fatiha`, `Al-Kahf`, `Yasin`, `Al-Mulk`, `Resume Last Played`).

## 20. Error State
If stream fails due to network drop: calm banner `"Audio stream interrupted. Check connection or play a downloaded Surah."` with `Retry` and `Show Downloaded Surahs`.

## 21. Offline State
- Downloaded Surahs play seamlessly offline with zero network calls!
- Undownloaded Surahs show clear `"Offline — Connect to stream or download"` disabled badge inside picker rather than spinning forever.

## 22. Permission-Denied State
On Android 13+, foreground media playback notification requires standard media session; gracefully degrades if notifications suppressed without crashing playback.

## 23. Android-Specific Behavior
- Full background service (`react-native-track-player` / `expo-audio` background session) with Lock Screen & Notification shade controls (`Play/Pause`, `Next`, `Prev`, `Close`).
- Supports storage management (shows MB used, `Delete Download` per Surah or Reciter, synced with `SCR-34` Storage Settings).

## 24. Mobile Web Behavior
Integrates browser `navigator.mediaSession` metadata and lock-screen play/pause actions where browser supports background audio; explicitly notes that OS browsers may pause audio if tab is killed and offline downloads use Web Cache API / IndexedDB when supported.

## 25. Tablet Behavior
Centered modal sheet (`maxWidth: 540px`).

## 26. Desktop Behavior
Persistent bottom `72px` Editorial Audio Dock spanning main canvas + expandable `/quran/audio` drawer/view with keyboard shortcuts (`Space`, `Left/Right` seek).

## 27. Accessibility Requirements
- Seek slider supports incremental keyboard/TalkBack step adjustments (`±10s`).
- All transport buttons have clear localized labels (`"Play Surah Al-Kahf"`, `"Repeat mode: off"`).

## 28. Analytics Events
- `audio_playback_started` (`surah_id`, `reciter_id`, `source: 'stream' | 'offline'`)
- `audio_surah_downloaded` (`surah_id`, `reciter_id`)

## 29. Acceptance Criteria
- [ ] Audio continues seamlessly when navigating between `SCR-15`, `SCR-06`, and `SCR-09`, and when Android screen locks.
- [ ] Downloaded Surahs play reliably in airplane mode.
- [ ] Disconnecting headphones pauses playback cleanly.
- [ ] Switching reciter preserves current Surah without crashing.

## 30. Dependencies and Open Questions
- Requires `DEC-002` (Reciter audio licensing & CDN hosting setup).
