# NIYYAHRA Documentation System

**Tagline:** *Your faith. Your journey.*  
**Positioning:** Premium Islamic Lifestyle & Personal Growth Platform

This directory (`docs/`) contains the complete, implementation-ready product, UI/UX design system, 36-screen specifications, technical architecture, quality assurance strategy, and implementation roadmap for **NIYYAHRA**.

> [!IMPORTANT]
> **Documentation Status:** Planning and specification phase. Application source code has not yet been initialized. All religious content sources, scholarly reviews, and commercial monetization decisions require explicit human approval prior to production launch (see [EXECUTION-STATUS.md](./EXECUTION-STATUS.md)).

---

## Documentation Navigation

### Core Project Control
- [PROJECT-OVERVIEW.md](./PROJECT-OVERVIEW.md) — Repository state, vision summary, platform scope, key assumptions, and unresolved human decisions.
- [MASTER-ROADMAP.md](./MASTER-ROADMAP.md) — End-to-end documentation and engineering phase roadmap.
- [EXECUTION-STATUS.md](./EXECUTION-STATUS.md) — Live phase tracker, validation logs, resolved issues, and blockers.
- [FINAL-DOCUMENTATION-AUDIT.md](./FINAL-DOCUMENTATION-AUDIT.md) — Cross-document consistency audit report (Phase 9).
- [FINAL-DELIVERABLES.md](./FINAL-DELIVERABLES.md) — Complete inventory of deliverables and launch-readiness summary (Phase 9).

### Phase 10 — Readiness Review (`docs/phase-10/`)
- [PRODUCT-READINESS-REVIEW.md](./phase-10/PRODUCT-READINESS-REVIEW.md) — Repo audit verification, pillar alignment, and MVP scope check.
- [VISUAL-DESIGN-REVIEW.md](./phase-10/VISUAL-DESIGN-REVIEW.md) — Borderless, shadowless, pill-radius visual audit and PNG reconciliation.
- [DECISION-REGISTER.md](./phase-10/DECISION-REGISTER.md) — Formal classification of `DEC-001` through `DEC-007`.
- [DEVELOPMENT-READINESS.md](./phase-10/DEVELOPMENT-READINESS.md) — Audit of `TASK-01`..`TASK-05` and engineering prerequisites.
- [PHASE-10-STATUS.md](./phase-10/PHASE-10-STATUS.md) — Phase 10 completion summary and reconciliation log.

### 1. Product Definition (`docs/product/`)
- [PRODUCT-REQUIREMENTS.md](./product/PRODUCT-REQUIREMENTS.md) — Business objectives, target markets, constraints, and success criteria.
- [PRODUCT-PRINCIPLES.md](./product/PRODUCT-PRINCIPLES.md) — Core ethical, spiritual, privacy, and UX principles.
- [USER-PERSONAS.md](./product/USER-PERSONAS.md) — Primary and secondary user archetypes.
- [USER-JOURNEYS.md](./product/USER-JOURNEYS.md) — End-to-end behavioral journeys and error recovery flows.
- [FEATURE-INVENTORY.md](./product/FEATURE-INVENTORY.md) — Exhaustive catalog of user-facing and Admin CMS features mapped to screens.
- [FUNCTIONAL-REQUIREMENTS.md](./product/FUNCTIONAL-REQUIREMENTS.md) — Testable `FR-*` specifications across all domains and CMS.
- [NON-FUNCTIONAL-REQUIREMENTS.md](./product/NON-FUNCTIONAL-REQUIREMENTS.md) — `NFR-*` specs for performance, offline capability, security, privacy, and reliability.
- [CONTENT-STRATEGY.md](./product/CONTENT-STRATEGY.md) — Religious content sourcing, scholarly review pipeline, licensing, and Admin CMS governance.
- [MONETIZATION-STRATEGY.md](./product/MONETIZATION-STRATEGY.md) — Proposed ethical commercial model and free/premium boundaries (pending approval).
- [RELEASE-SCOPE.md](./product/RELEASE-SCOPE.md) — Strict separation of MVP (v1.0), v1.1, and future iOS/post-launch releases.

### 2. Design & UX System (`docs/design/`)
- [BRAND-GUIDELINES.md](./design/BRAND-GUIDELINES.md) — Brand identity, logo direction, tone of voice, and visual guardrails.
- [DESIGN-SYSTEM.md](./design/DESIGN-SYSTEM.md) — System philosophy, styling architecture (Web CSS Modules vs. RN StyleSheet), and token consumption.
- [COLOR-TOKENS.md](./design/COLOR-TOKENS.md) — Light (Editorial) & Dark (Modern Dark) color palette, semantic mappings, and WCAG contrast verification.
- [design-tokens.json](./design/design-tokens.json) — Machine-readable single source of truth for design tokens.
- [TYPOGRAPHY.md](./design/TYPOGRAPHY.md) — Multilingual type scales (Arabic, Bangla, English), line heights, and script mixing rules.
- [SPACING-AND-LAYOUT.md](./design/SPACING-AND-LAYOUT.md) — Spatial rhythm, grid systems, surfaces, borders, and elevation restraint.
- [ICONOGRAPHY-AND-ILLUSTRATION.md](./design/ICONOGRAPHY-AND-ILLUSTRATION.md) — Icon stroke system, semantic icons, and non-generic illustration principles.
- [COMPONENT-LIBRARY.md](./design/COMPONENT-LIBRARY.md) — Reusable UI component specifications, variants, states, and platform mappings.
- [INTERACTION-GUIDELINES.md](./design/INTERACTION-GUIDELINES.md) — Motion timings, haptics, gestures, and tactile feedback rules.
- [ACCESSIBILITY.md](./design/ACCESSIBILITY.md) — WCAG 2.1 AA compliance, screen readers, dynamic type, and touch targets.
- [RESPONSIVE-GUIDELINES.md](./design/RESPONSIVE-GUIDELINES.md) — Breakpoints and adaptive layout rules across Android, mobile web, tablet, and desktop.
- [RTL-AND-MULTILINGUAL.md](./design/RTL-AND-MULTILINGUAL.md) — Bidirectional layout, Arabic/Bangla/English mixing, numerals, and calendar localization.
- [NAVIGATION-SPECIFICATION.md](./design/NAVIGATION-SPECIFICATION.md) — Complete sitemap, Android bottom nav, Web sidebar, contextual entry points, and guest/auth flows.
- [`screens/`](./design/screens/) — Detailed 30-section specifications for all 36 screens (`01-splash.md` through `36-privacy-about.md`).

### 3. Technical Architecture (`docs/architecture/`)
- [SYSTEM-OVERVIEW.md](./architecture/SYSTEM-OVERVIEW.md) — High-level architecture, component boundaries, and platform targets.
- [ARCHITECTURE-DECISIONS.md](./architecture/ARCHITECTURE-DECISIONS.md) — Formal Architecture Decision Records (ADRs) with trade-off analysis.
- [MONOREPO-STRUCTURE.md](./architecture/MONOREPO-STRUCTURE.md) — Workspace organization, shared TypeScript domain packages, and build graph.
- [FRONTEND-ARCHITECTURE.md](./architecture/FRONTEND-ARCHITECTURE.md) — Next.js App Router web application architecture and Admin CMS portal.
- [MOBILE-ARCHITECTURE.md](./architecture/MOBILE-ARCHITECTURE.md) — React Native + Expo mobile architecture (Android v1.0, iOS-ready).
- [BACKEND-ARCHITECTURE.md](./architecture/BACKEND-ARCHITECTURE.md) — Modular monolith NestJS backend architecture and module boundaries.
- [DATABASE-DESIGN.md](./architecture/DATABASE-DESIGN.md) — PostgreSQL (server) & SQLite (local) schemas, ER diagrams, and indexing.
- [API-DESIGN.md](./architecture/API-DESIGN.md) — REST API conventions, versioning, validation, error contracts, and endpoint examples.
- [AUTHENTICATION-AND-AUTHORIZATION.md](./architecture/AUTHENTICATION-AND-AUTHORIZATION.md) — Guest-first usage, JWT/refresh token lifecycle, OAuth/passkey options, and RBAC for Admin CMS.
- [OFFLINE-FIRST-STRATEGY.md](./architecture/OFFLINE-FIRST-STRATEGY.md) — Local-first SQLite persistence, content bundles, and offline degradation.
- [SYNCHRONIZATION-STRATEGY.md](./architecture/SYNCHRONIZATION-STRATEGY.md) — Incremental delta sync, idempotency, and conflict resolution rules.
- [NOTIFICATION-ARCHITECTURE.md](./architecture/NOTIFICATION-ARCHITECTURE.md) — Android local prayer alarms vs. Web push/in-app notification realities.
- [CONTENT-ARCHITECTURE.md](./architecture/CONTENT-ARCHITECTURE.md) — Quran/Dua/Hadith versioning, audio CDN delivery, and Admin CMS publishing pipeline.
- [SECURITY-AND-PRIVACY.md](./architecture/SECURITY-AND-PRIVACY.md) — Threat model, worship-data privacy, encryption, and GDPR/privacy compliance.
- [PERFORMANCE-AND-SCALABILITY.md](./architecture/PERFORMANCE-AND-SCALABILITY.md) — Budgets, caching layers, Quran rendering performance, and scaling paths.
- [OBSERVABILITY.md](./architecture/OBSERVABILITY.md) — Structured logging, privacy-safe telemetry, error tracking, and health probes.
- [DEPLOYMENT-STRATEGY.md](./architecture/DEPLOYMENT-STRATEGY.md) — CI/CD pipelines, environments, Android Play Store, Web hosting, and database migrations.

### 4. Quality & Verification (`docs/quality/`)
- [QA-STRATEGY.md](./quality/QA-STRATEGY.md) — Quality gates, defect triage, and verification ownership.
- [TESTING-STRATEGY.md](./quality/TESTING-STRATEGY.md) — Unit, integration, contract, E2E, offline, and physical Android testing pyramid.
- [ACCESSIBILITY-CHECKLIST.md](./quality/ACCESSIBILITY-CHECKLIST.md) — Actionable pre-release accessibility verification list.
- [DESIGN-REVIEW-CHECKLIST.md](./quality/DESIGN-REVIEW-CHECKLIST.md) — Editorial design fidelity and visual regression checklist.
- [SECURITY-CHECKLIST.md](./quality/SECURITY-CHECKLIST.md) — OWASP Mobile/Web Top 10 and worship-privacy security controls.
- [CONTENT-VERIFICATION-CHECKLIST.md](./quality/CONTENT-VERIFICATION-CHECKLIST.md) — Mandatory scholarly, translation, and licensing sign-off checklist.
- [RELEASE-CHECKLIST.md](./quality/RELEASE-CHECKLIST.md) — Go/No-Go launch gate checklist.

### 5. Implementation Planning (`docs/implementation/`)
- [IMPLEMENTATION-ROADMAP.md](./implementation/IMPLEMENTATION-ROADMAP.md) — Sequenced delivery milestones from foundation to v1.0 launch.
- [DEVELOPMENT-PHASES.md](./implementation/DEVELOPMENT-PHASES.md) — Detailed engineering phase breakdown and exit criteria.
- [FEATURE-DEPENDENCIES.md](./implementation/FEATURE-DEPENDENCIES.md) — Dependency DAG and critical path across features and infrastructure.
- [TASK-BREAKDOWN.md](./implementation/TASK-BREAKDOWN.md) — Granular, dependency-ordered engineering tasks (`TASK-*`) with deliverables and verification methods.
- [DEFINITION-OF-DONE.md](./implementation/DEFINITION-OF-DONE.md) — Standards for code, tests, docs, accessibility, and design sign-off.
Developer: Md.Rakib Islam
