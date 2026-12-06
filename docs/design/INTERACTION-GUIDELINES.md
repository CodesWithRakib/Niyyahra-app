# NIYYAHRA — Interaction & Motion Guidelines

**Document ID:** `DES-009`  
**Related:** [COMPONENT-LIBRARY.md](./COMPONENT-LIBRARY.md), [ACCESSIBILITY.md](./ACCESSIBILITY.md)

---

## 1. Motion Philosophy: Serene & Purposeful
Motion in NIYYAHRA conveys spatial continuity and tactile reassurance—never arcade bounce, flashy confetti, or sluggish 600ms transitions that delay worship lookup.

- **Duration Scale (`design-tokens.json -> motion`):**
  - `instant (100ms)`: Micro press scale (`0.985`), checkbox fill, Tasbih tap pulse.
  - `fast (160ms)`: Tab underline glide, chip toggle, tooltip reveal.
  - `normal (240ms)`: Bottom sheet slide-up, reader toolbar auto-hide, progress ring update.
  - `slow (360ms)`: Screen stack push/pop transition.
- **Easing:** `standard` (`cubic-bezier(0.2, 0.0, 0.0, 1.0)`) for spatial moves; `decelerate` for incoming sheets; `accelerate` for dismissals.
- **Reduce Motion Honor:** When OS `prefers-reduced-motion` (Web) / `AccessibilityInfo.isReduceMotionEnabled()` (Android) OR the user's in-app `Reduce Motion` toggle (`SCR-34`) is active, all slide/scale animations collapse to subtle `120ms` opacity crossfades (or instant state swaps), and skeleton pulses become static.

---

## 2. Tactile & Haptic Feedback Rules (Android + Web)

| Interaction | Android Haptic (`expo-haptics`) | Web Feedback | Respects Haptics Toggle? |
| :--- | :--- | :--- | :--- |
| Tasbih Increment (`SCR-21`) | `ImpactFeedbackStyle.Light` | Optional `navigator.vibrate(12)` on mobile Chrome | Yes (`SCR-34` / `SCR-21`) |
| Tasbih Round Complete (`SCR-21`) | `NotificationFeedbackType.Success` (distinct double-pulse) | Visual ring glow pulse | Yes |
| Qibla Aligned `±3°` (`SCR-12`) | Single `ImpactFeedbackStyle.Medium` on cone entry (2s cooldown) | Visual pointer highlight | Yes |
| Prayer / Amal Check-off (`SCR-10`, `SCR-20`) | `SelectionAsync()` subtle tick | Visual checkmark transition | Yes |
| Destructive Confirm (`Reset` / `Delete`) | `NotificationFeedbackType.Warning` on dialog open | Focus ring on `Cancel` | No (safety cue) |

---

## 3. Gesture & Keyboard Conventions

### 3.1 Mobile Touch Gestures
- **Swipe Left on List Row (`SCR-08`, `SCR-18`):** Reveals single `Delete` / `Dismiss` action; always paired with `5s` `Undo` snackbar (or confirmation modal for Notes with text).
- **Horizontal Swipe in Detail Readers (`SCR-16`, `SCR-25`, `SCR-27`):** Advances smoothly to Next/Previous Ayah, Dua, or Hadith.
- **Tap Margin in Quran Reader (`SCR-15`):** Toggles distraction-free toolbar visibility cleanly without interfering with Ayah selection taps.
- **Swipe Down on Sheet (`SCR-17` Audio Player, Pickers):** Minimizes or closes sheet smoothly.

### 3.2 Desktop Web Keyboard Shortcuts
| Scope | Shortcut | Behavior |
| :--- | :--- | :--- |
| Global | `Ctrl/Cmd + K` or `/` | Focus Global / Library Search |
| Global | `Esc` | Close active modal/drawer or clear active search input |
| Quran Reader (`SCR-15`) | `J` / `K` or `ArrowDown` / `ArrowUp` | Highlight next / previous Ayah |
| Quran Reader / Audio (`SCR-15`, `SCR-17`) | `Space` | Play / Pause active Quran recitation (when not typing in an input) |
| Quran Reader (`SCR-15`) | `B` | Bookmark highlighted Ayah |
| Tasbih Counter (`SCR-21`) | `Space` or `Enter` | Increment Tasbih count (when focus is on tap surface / body) |

---

## 4. Micro-Interaction Guardrails
1. **No Auto-Playing Audio on Launch:** Audio never starts unexpectedly on opening `SCR-06`, `SCR-15`, or `SCR-25`—always user-initiated.
2. **Debounce & Optimistic Persistence:** Tapping Prayer Tracker (`SCR-10`), Daily Amal (`SCR-20`), or Tasbih (`SCR-21`) updates UI instantaneously (`< 16ms` optimistic frame) while committing deterministically to SQLite in the background; on rare write failure, rolls back cleanly with toast feedback.
3. **Scroll-Position Preservation:** Returning from `SCR-15` -> `SCR-16` -> `SCR-15`, or `SCR-14` -> `SCR-15` -> `SCR-14`, preserves exact scroll coordinates.
