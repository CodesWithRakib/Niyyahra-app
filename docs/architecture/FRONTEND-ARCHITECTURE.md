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
- **Local Store (Native `IndexedDB`):** Versioned browser persistence (`niyyahra_web`, v1 schema in `apps/web/src/db/`) using typed native `IDBDatabase` transactions without an external IndexedDB wrapper (`user_preferences`, `sync_outbox`, `sync_state`, `content_cache`, validated with Zod contracts and tested via `fake-indexeddb`).
- **Server State & API Client (`@niyyahra/api-client`):** Shared typed client configured with `WebCookieAuthAdapter` (`credentials: "include"` + single-flight refresh mutex, zero `document.cookie` or JS token storage access).
- **Global Audio Provider:** Deferred to `TASK-15` (React Context wrapping root `(app)` layout owning an HTML5 `<audio>` element + `navigator.mediaSession` integration).

## 4. Styling & RTL Implementation
- `@niyyahra/tokens/css` provides `[data-theme="light"]` and `[data-theme="dark"]` CSS Custom Properties generated from `design-tokens.json`, enforcing zero borders, `box-shadow: none`, and pill radii.
- `<html lang={uiLocale} dir={direction}>` updates dynamically; CSS Modules use logical properties (`margin-inline`, `padding-inline`).
- Self-hosted fonts (`@fontsource/manrope`, `@fontsource/noto-sans-bengali`, `@fontsource/noto-naskh-arabic`, `@fontsource/amiri`) bundle cleanly at build time so zero external font CDN requests occur at runtime or during offline CI builds.
