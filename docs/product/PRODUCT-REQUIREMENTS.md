# NIYYAHRA — Product Requirements Document (PRD)

**Document ID:** `PROD-001`  
**Owner:** Principal Product Architect  
**Status:** Draft for Stakeholder Alignment

---

## 1. Product Purpose & Problem Statement

Many Muslim users today rely on fragmented tools: one app for prayer times (often cluttered with intrusive ads and questionable location tracking), another for Quran reading, a physical or generic counter for Tasbih, spreadsheets or notes for Qaza and Khatam planning, and unverified social media posts for Duas and Hadith.

**NIYYAHRA** (*"Your faith. Your journey."*) solves this fragmentation by uniting daily worship (**Practice**), verified scriptural study (**Knowledge**), and intentional habit formation (**Growth**) inside a calm, editorial, privacy-respecting digital companion.

---

## 2. Strategic Pillars & Core Objectives

| Pillar | Objective | Primary User Outcomes | Mapped Screen Groups |
| :--- | :--- | :--- | :--- |
| **1. Practice** | Make daily worship effortless, accurate, and private. | Accurate prayer schedules, reliable Qibla orientation, discreet prayer/Qaza logging, tactile Tasbih counting, and sustainable Amal routines. | Group C (Prayer & Qibla), Group E (Amal & Dhikr) |
| **2. Knowledge** | Deliver an elevated, verified reading and listening experience. | Distraction-free Arabic-first Quran reading, trusted Bangla/English translations, separately attributed Tafsir, gapless recitation audio, and sourced Dua/Hadith collections. | Group D (Quran), Group F (Dua & Hadith) |
| **3. Growth** | Support reflective personal consistency without competitive pressure. | Non-gamified progress insights, Hijri/Gregorian planning, structured Ramadan & Khatam schedules, and transparent Zakat calculation. | Group B (Home), Group G (Planner), Group H (Profile & Insights) |

---

## 3. Target Audience

### 3.1 Primary Audience
- **Bengali & English-speaking Muslims** (Bangladesh, diaspora communities in South Asia, UK, North America, Middle East, and Southeast Asia) who read Quran in Arabic alongside **Bangla** and/or **English** translations and seek a serene, trustworthy alternative to ad-heavy utility apps.
- **Working professionals and university students** who need reliable offline access during commutes, crisp desktop web access during study/work, and calm mobile reminders without social notification fatigue.

### 3.2 Secondary Audience
- **Consistent seekers and Ramadan planners** preparing annual Khatam goals, tracking Qaza obligations privately, or organizing structured morning/evening Dhikr routines.
- **Internal Content Stewards & Scholars** (using the separate Admin CMS) responsible for curating, reviewing, versioning, and publishing verified scriptural texts, translations, and audio metadata.

---

## 4. Product Differentiators

1. **Zero-Ad, Zero-Surveillance Worship Core:** Worship logs (prayer completion, Qaza debt, personal notes, Zakat inputs) are never sold, used for ad targeting, or exposed publicly.
2. **Premium Editorial Craft:** Intentional typography for Arabic (*Amiri / Noto Naskh Arabic*), Bangla (*Noto Sans Bengali*), and English (*Manrope / Inter*) with generous whitespace rather than repetitive dashboard card grids.
3. **True Guest-First Offline Architecture:** Users can install, set location, pray, read downloaded Quran Surahs, count Tasbih, and browse cached Duas without creating an account. Cloud sync (`SCR-35`) is strictly opt-in.
4. **Non-Competitive Growth:** No public leaderboards, harsh streak-shaming, or slot-machine badges. Insights (`SCR-33`) emphasize gentle continuity and personal reflection.
5. **Source Transparency:** Every Hadith, Dua, Tafsir excerpt, and Zakat assumption surfaces its explicit source attribution and scholarly review status.

---

## 5. Platform & Operational Constraints

- **v1.0 Platforms:** Android native (via React Native + Expo) and Responsive Web (Next.js) plus Internal Admin CMS.
- **Future Platform:** iOS (architectural parity enforced from Day 1; no Android-only business logic).
- **Theological Guardrail:** NIYYAHRA does **not** issue personalized Islamic legal verdicts (*fatwas*), nor does it use generative AI to synthesize religious rulings, Quran translations, or Hadith gradings.
- **Offline Requirement:** Prayer calculation, Qibla compass (on hardware-equipped mobile), Tasbih, daily Amal, bookmarks, and cached Quran/Dua/Hadith packs must function without network connectivity.

---

## 6. Product Success Criteria (Qualitative & Measurable Engineering Targets)

> [!NOTE]
> No market-size or revenue projections are fabricated here. Below are verifiable engineering and product-quality criteria for v1.0 readiness.

- **Reliability:** Zero silent failures on scheduled Android prayer alarms during offline/doze states across supported Android versions (Android 10–15).
- **Integrity:** 100% of published Quran, Hadith, Dua, and Tafsir records carry traceable source metadata and CMS review approval before reaching production APIs.
- **Continuity:** Full bidirectional local-to-cloud sync without data loss for user bookmarks, notes, routines, prayer logs, and Khatam plans.
- **Accessibility:** Full WCAG 2.1 AA contrast compliance in both Light (`#F5F1E8`) and Dark (`#102E28`) themes, plus verified TalkBack/keyboard navigation across all 36 screens.
