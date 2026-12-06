# NIYYAHRA — Responsive Design Guidelines

**Document ID:** `DES-010`  
**Related:** [SPACING-AND-LAYOUT.md](./SPACING-AND-LAYOUT.md), [NAVIGATION-SPECIFICATION.md](./NAVIGATION-SPECIFICATION.md)

---

## 1. Breakpoint Matrix

| Tier | Width Range | Primary Devices | Navigation Shell | Content Column Strategy |
| :--- | :--- | :--- | :--- | :--- |
| **Compact (`xs`)** | `< 375px` | Small Android phones (`320px–360px`) | 5-tab Bottom Bar (`Home, Quran, Prayer, Amal, Profile`) | Single column, `16px` horizontal padding, compact wrapping on status pills (`SCR-10`) |
| **Standard Mobile (`sm`)** | `375px – 599px` | Standard Android phones & Mobile Web browsers | 5-tab Bottom Bar + Top Header | Single column, `16px–20px` padding, stacked sheets (`BottomSheet`) |
| **Tablet (`md`)** | `600px – 1023px` | Android Tablets, Foldables unfolded, iPad-sized Web | Bottom Tab Bar (or rail at `>= 840px`) | Centered editorial frame (`640px–680px`) or 2-column asymmetric split (`SCR-06`, `SCR-09`, `SCR-28`, `SCR-31`) |
| **Desktop (`lg`)** | `1024px – 1279px` | Laptops & Desktop browsers | Left Editorial Sidebar (`260px`) + Top Header (`64px`) | Single centered editorial canvas (`720px` reading / `920px` workspace) |
| **Wide Desktop (`xl`)** | `>= 1280px` | Large monitors | Left Sidebar (`260px`) + Top Header + Optional Right Contextual Panel (`340px–360px`) | Master-detail / split study view (`SCR-15 + SCR-16`, `SCR-06 + SCR-07`, `SCR-24 + SCR-25`, `SCR-26 + SCR-27`) |

---

## 2. Platform-Specific Responsive Rules
1. **Android Multi-Window & Foldables:** Never lock orientation on Tablets/Foldables unless specifically justified; use `useWindowDimensions()` dynamically so unfolding a foldable phone smoothly widens `SCR-15` Quran Reader (`680px` centered paper) or splits `SCR-28` Calendar.
2. **Mobile Web Viewport Safety:** Use dynamic viewport height (`100dvh` instead of `100vh`) so mobile browser address bars never clip sticky `Continue` buttons (`SCR-03..05`) or Tasbih tap areas (`SCR-21`).
3. **Web Hover vs. Mobile Touch:** Secondary inline row actions (e.g., quick Play or Bookmark icon on Desktop `SCR-14` / `SCR-22` rows) are always visible or clearly accessible via tap/menu on touch devices—never hidden behind hover-only interactions!
4. **Audio Player Docking:**
   - Mobile (`< 1024px`): `MiniAudioBar` (`60px`) docks directly above `BottomTabBar`.
   - Desktop (`>= 1024px`): `EditorialAudioDock` (`72px`) spans the bottom of the main workspace column without overlapping sidebar footer items.
