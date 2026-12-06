# NIYYAHRA — Monorepo Structure

**Document ID:** `ARCH-003`  
**Tooling:** `pnpm` workspaces (`pnpm 12.x`) + `Turborepo`

---

## 1. Repository Layout

```text
niyyahra/
├── apps/
│   ├── mobile/                 # Expo React Native app (Android v1.0, iOS v2.0)
│   ├── web/                    # Next.js App Router (User Web App + /admin CMS)
│   └── api/                    # NestJS Modular Monolith REST Backend
│
├── packages/
│   ├── tokens/                 # Generates CSS vars & RN TS tokens from docs/design/design-tokens.json
│   ├── domain/                 # Pure TS: Prayer math, Qibla, Hijri, Khatam, Zakat, Sync merge helpers
│   ├── validation/             # Canonical Zod schemas & inferred DTO types shared across all apps
│   ├── api-client/             # Typed REST SDK wrapper for Web & Mobile
│   ├── i18n/                   # Bundled localized UI strings (en.json, bn.json, ar.json) + formatters
│   └── tsconfig/               # Shared strict TypeScript base configs
│
├── docs/                       # Complete Product, Design, Architecture & QA Blueprint
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

---

## 2. Dependency Boundaries (Enforced via ESLint / TypeScript Project References)

```mermaid
flowchart BT
    TOKENS["@niyyahra/tokens"]
    DOMAIN["@niyyahra/domain"]
    VAL["@niyyahra/validation"]
    I18N["@niyyahra/i18n"]
    CLIENT["@niyyahra/api-client"]

    MOB["apps/mobile"] --> TOKENS & DOMAIN & VAL & I18N & CLIENT
    WEB["apps/web"] --> TOKENS & DOMAIN & VAL & I18N & CLIENT
    API["apps/api"] --> DOMAIN & VAL
    CLIENT --> VAL
```

### Strict Dependency Rules
1. `packages/domain`, `packages/validation`, `packages/i18n`, and `packages/tokens` must have **zero runtime imports** of `react-native`, `next`, or `@nestjs/*`—keeping them 100% portable and unit-testable in sub-second Vitest runs.
2. `apps/mobile` never imports from `apps/web` or `apps/api`, and vice versa.
3. `@niyyahra/api-client` depends only on `@niyyahra/validation` and standard `fetch`.
