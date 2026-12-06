# NIYYAHRA — Frontend Web & Admin CMS Architecture

**Document ID:** `ARCH-004`  
**Stack:** Next.js (App Router) + TypeScript + CSS Modules + `@niyyahra/tokens`

---

## 1. Application Structure (`apps/web`)
- **Public & User App Routes (`(app)/`):** Implements all 36 screens mapped in [NAVIGATION-SPECIFICATION.md](../design/NAVIGATION-SPECIFICATION.md) (`/home`, `/prayer`, `/quran`, `/amal`, `/knowledge/*`, `/planner/*`, `/profile`, `/settings/*`).
- **Admin CMS Routes (`(admin)/admin/*`):** Completely isolated route group protected by server-side Admin RBAC session checks, excluded from user navigation and bundle chunks via route splitting.

## 2. Rendering & Caching Strategy
| Route Group | Rendering Mode | Rationale |
| :--- | :--- | :--- |
| `/welcome`, `/onboarding/*`, `/settings/about` | Static / Client-hydrated | Fast first paint; `/settings/about` serves public Play Store Privacy & Account Deletion links. |
| `/quran`, `/quran/[surahId]`, `/knowledge/dua/*`, `/knowledge/hadith/*` | Hybrid (SSR/ISR for SEO + IndexedDB local cache for instant offline reads) | Enables instant page loads and clean offline browsing once visited or synced via PWA Service Worker. |
| `/home`, `/prayer/*`, `/amal/*`, `/planner/*`, `/profile/*` | Client-first Local Workspace inside App Shell | Prayer times, Tasbih, trackers, and Zakat compute 100% locally in browser with zero server round-trips. |
| `/admin/*` | Dynamic SSR + Protected Client Forms | Strictly authenticated internal staff portal (`ADMIN`, `SCHOLAR_REVIEWER`, `CONTENT_EDITOR`). |

## 3. State Management & Persistence
- **Local Store (`IndexedDB` via `Dexie`):** Mirrors mobile entity structure (`userPreferences`, `prayerLogs`, `qazaEvents`, `bookmarks`, `notes`, `routines`, `amalLogs`, `khatamPlans`, `cachedQuranSurahs`, `syncOutbox`).
- **Server State (`TanStack Query`):** Used strictly for remote Tafsir lookups, Admin CMS mutations, and Auth/Sync status—never wraps local-only prayer math!
- **Global Audio Provider:** React Context wrapping root `(app)` layout owning an HTML5 `<audio>` element + `navigator.mediaSession` integration so audio continues seamlessly across Next.js App Router transitions.

## 4. Styling & RTL Implementation
- Build script outputs `tokens.css` declaring `[data-theme="light"]` and `[data-theme="dark"]` CSS Custom Properties directly from `design-tokens.json`.
- `<html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>` updated dynamically; CSS Modules use logical properties (`margin-inline-start`, `border-inline-end`) exclusively.
- Bundled fonts (`Manrope`, `Noto Sans Bengali`, `Amiri`, `Noto Naskh Arabic`) loaded via `next/font/google` (self-hosted at build time by Next.js!) so zero external font CDN requests occur at runtime.
