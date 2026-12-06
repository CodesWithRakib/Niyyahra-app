# NIYYAHRA — Religious Content Strategy & Governance

**Document ID:** `PROD-008`  
**Related:** [CONTENT-ARCHITECTURE.md](../architecture/CONTENT-ARCHITECTURE.md), [CONTENT-VERIFICATION-CHECKLIST.md](../quality/CONTENT-VERIFICATION-CHECKLIST.md)

---

## 1. Core Mandate on Religious Authenticity
> [!CAUTION]
> **Non-Negotiable Rule:** NIYYAHRA must never fabricate Quran verses, Hadith citations, authenticity gradings, scholarly attributions, or Islamic legal rulings. Generative AI must **never** be used to generate or alter religious texts, translations, or *fiqh* verdicts.

Every piece of religious content displayed in NIYYAHRA must satisfy four criteria before reaching production:
1. **Verified Primary Source** — Traceable to an established, reputable corpus.
2. **Cleared Licensing** — Confirmed open license, public domain, or written commercial permission for Android, Web, and offline redistribution.
3. **Qualified Human Review** — Approved in the Admin CMS by a designated `SCHOLAR_REVIEWER` before publishing.
4. **Immutable Provenance** — Stored with `source_name`, `source_reference`, `translator_or_author`, `license_type`, `content_version`, and `checksum`.

---

## 2. Content Domains & Candidate Sources (Pending Formal Verification)

> [!IMPORTANT]
> The sources below are **candidate references for human review and license clearance (`DEC-001`, `DEC-002`)**—not yet cleared for production distribution.

| Content Domain | Required Attributes | Candidate / Reference Standards to Evaluate | Verification Owner |
| :--- | :--- | :--- | :--- |
| **Quran Arabic Text** | Uthmani script (6,236 Ayahs, 114 Surahs), Sajdah markers, Juz/Hizb/Page metadata, checksum per Surah | Tanzil.net Uthmani / King Fahd Glorious Quran Printing Complex | Qualified Qari / Quran Text Reviewer + Legal |
| **Quran Translations (English & Bangla)** | Verse-aligned text, translator attribution, edition year, optional concise footnotes | English: *Sahih International* / *The Clear Quran* (licensing check); Bangla: *Bayaan Foundation* / *Muhiuddin Khan* / *Abu Bakr Zakaria* (licensing check) | Scholar Reviewer + Licensing |
| **Tafsir (Separately Verified)** | Explicit Tafsir book title, scholar name, verse span, clearly separated UI tab from Quran translation | Concise/abridged classical Tafsir (e.g., *Tafsir Ibn Kathir* abridged / *Tafsir al-Jalalayn* / verified Bangla Tafsir) | Scholar Reviewer + Licensing |
| **Quran Audio Recitations** | Per-Surah & per-Ayah timing/manifest (optional phase 2 for word highlight), reciter bio, bitrate | Publicly licensed reciter archives (e.g., EveryAyah / MP3Quran / direct reciter permissions) | Audio Licensing Lead |
| **Dua & Adhkar** | Arabic with *tashkeel*, verified Bangla & English translation, transliteration (reviewed), exact reference | *Hisn al-Muslim* (Fortress of the Muslim), Quranic Rabbana Duas, Sahih Prophetic Duas | Scholar Reviewer |
| **Hadith Collections** | Arabic matn (where available), Bangla & English translation, book/chapter/number, narrator, authenticity grading | *Sahih al-Bukhari*, *Sahih Muslim*, *Riyad as-Salihin*, *40 Hadith Nawawi* (grading strictly sourced, never inferred) | Hadith Scholar Reviewer |

---

## 3. Admin CMS Editorial & Publishing Pipeline

```mermaid
stateDiagram-v2
    [*] --> Draft: Content Editor creates/imports
    Draft --> TechnicalValidation: Schema & Ayah count check
    TechnicalValidation --> ScholarlyReview: Passes automated integrity
    ScholarlyReview --> ChangesRequested: Reviewer flags typo/citation issue
    ChangesRequested --> Draft: Editor corrects
    ScholarlyReview --> Approved: Scholar Reviewer signs off
    Approved --> PublishedBundle: Admin builds versioned manifest
    PublishedBundle --> [*]
```

### Mandatory Automated & Human Checks
- **Quran Integrity Guard:** CMS rejects any Quran Arabic or translation pack if Surah count != `114` or total Ayah count != `6,236` or SHA-256 hash mismatches.
- **Citation Guard:** Any Dua or Hadith item without a non-empty `source_reference` cannot move past `TechnicalValidation`.
- **Correction Hotfix Policy:** If an error is ever discovered in published religious text, the Admin CMS issues an urgent patch bundle version (`vX.Y.Z`) and clients prioritize downloading content integrity patches on next sync.

---

## 4. Transliteration & Language Policy
- **Transliteration** is provided only as a phonetic aid for learners in `SCR-22` (Dhikr) and `SCR-25` (Dua) when explicitly reviewed—with a subtle note encouraging learning Arabic pronunciation directly.
- **Bangla Terminology:** Use natural, widely understood Bangladeshi Islamic terms (e.g., নামাজ/সালাত, রোজা/সিয়াম, কুরআন, তাসবিহ, যাকাত) consistently across UI labels while keeping Arabic terms accurately transliterated where appropriate.
