# NIYYAHRA — Monetization Strategy (Proposal)

**Document ID:** `PROD-009`  
**Status:** `PROPOSAL — REQUIRES HUMAN APPROVAL (DEC-004)`  
**Related:** [PRODUCT-PRINCIPLES.md](./PRODUCT-PRINCIPLES.md), [RELEASE-SCOPE.md](./RELEASE-SCOPE.md)

---

## 1. Ethical Commercial Philosophy
NIYYAHRA must be a sustainable product **without compromising spiritual dignity or user trust**:
- **Never Ad-Supported Worship:** No banner ads, interstitials before prayer times, or third-party ad tracking SDKs anywhere in the app.
- **No Paywalls on Core Obligations:** Prayer times, Qibla, Prayer/Qaza tracking, full Quran reading (Arabic + baseline translations), Tasbih, essential Duas, and Zakat calculation remain **100% free**.
- **No Artificial Scarcity or Guilt:** Never lock Qaza recovery, Ramadan tracking, or basic backups behind manipulative "your streak will die unless you upgrade" tactics.

> [!IMPORTANT]
> No revenue targets, conversion rate assumptions, or market-size estimates are included here because none have been validated externally. Pricing tiers below represent a structural product proposal only.

---

## 2. Proposed Tier Structure (NIYYAHRA Core vs. NIYYAHRA Patron / Plus)

| Capability | NIYYAHRA Free (Forever Core) | NIYYAHRA Plus / Patron (Proposed Paid Tier) |
| :--- | :--- | :--- |
| Prayer Times, Alarms & Qibla Compass | Full access | Full access |
| Prayer Tracker & Qaza Ledger | Full access | Full access |
| Quran Reader (Arabic + Core Bangla/English Translations) | Full access + offline text | Full access + multiple side-by-side translations & extra Tafsir packs |
| Quran Audio Streaming & Offline Downloads | Streaming + selected reciters / Surah downloads | Full multi-reciter offline packs + high-bitrate CDN caching + sleep/memorization presets |
| Bookmarks, Notes & Cloud Sync | Basic sync (essential bookmarks, settings, prayer/Qaza logs) | Unlimited rich notes, multi-device full history & JSON/PDF archive exports |
| Daily Amal, Tasbih & Custom Routines | Full access (up to reasonable local routines, e.g., 5 active custom routines) | Unlimited custom routines & seasonal templates |
| Dua & Hadith Libraries | Complete curated libraries | Extended topical collections & audio recitations |
| Planners (Islamic Calendar, Ramadan, Khatam, Zakat) | Full access | Multi-year planner history & family/multiple Zakat worksheet profiles |
| Patron / Sadaqah Impact Option | — | Optional "Sponsor a Student / Gift Plus" or Pay-What-You-Can regional pricing |

---

## 3. Technical & Architectural Implications
- **v1.0 Launch Readiness:** If monetization is deferred to `v1.1`, the architecture still includes an `entitlements` abstraction (`FREE` default) in the backend and client state so billing (Google Play Billing for Android, Stripe/Paddle for Web) can be plugged in later without schema rewrites.
- **Offline Entitlement Grace:** Paid users traveling offline keep cached entitlements for a generous grace period (e.g., 30 days) so worship study is never abruptly cut off mid-flight.

---

## 4. Open Decisions Required (`DEC-004`)
1. Confirm whether v1.0 launches completely free (audience & trust building) with Plus introduced in v1.1, or launches with subscriptions active on Day 1.
2. Confirm regional pricing (e.g., BDT-accessible pricing in Bangladesh vs. USD/GBP tiers).
3. Confirm whether optional donation/patronage model is legally structured under the operating entity.
