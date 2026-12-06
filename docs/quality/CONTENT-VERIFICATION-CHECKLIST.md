# NIYYAHRA — Religious Content Verification Checklist

**Document ID:** `QA-006`  
**Status:** `MANDATORY PRE-LAUNCH GATE (DEC-001, DEC-002)`  
**Related:** [CONTENT-STRATEGY.md](../product/CONTENT-STRATEGY.md), [CONTENT-ARCHITECTURE.md](../architecture/CONTENT-ARCHITECTURE.md)

---

> [!CAUTION]
> **Launch Blocker:** Production deployment must **not** proceed until every applicable box below has documented sign-off from a qualified human reviewer (`SCHOLAR_REVIEWER`) and licensing owner.

- [ ] **Quran Arabic Text (`114` Surahs / `6,236` Ayahs):**
  - [ ] Exact verse count (`6,236`), Surah order, and Sajdah markers verified against approved Uthmani master corpus.
  - [ ] Confirmed Surah At-Tawbah (`#9`) has zero standalone *Bismillah* header in `SCR-15`.
  - [ ] Verified Arabic Unicode normalization (`NFC`) and zero missing *tashkeel* / diacritic corruption in bundled SQLite.
- [ ] **Quran Translations (English & Bangla):**
  - [ ] Written license / open-use permission verified for chosen English and Bangla translations (`DEC-001`).
  - [ ] Translator name, edition, and copyright/attribution appear accurately in `SCR-15`, `SCR-16`, and `SCR-36`.
- [ ] **Tafsir Packs:**
  - [ ] Verified source book, author, and clear UI separation from Quran translation (`SCR-16`).
- [ ] **Dua & Dhikr Collections (`SCR-22`, `SCR-24`, `SCR-25`):**
  - [ ] Every Dua and Dhikr entry reviewed for Arabic accuracy, diacritics, and authentic reference citation.
  - [ ] Optional transliteration reviewed by qualified editor (or omitted cleanly if unverified).
- [ ] **Hadith Collections (`SCR-26`, `SCR-27`):**
  - [ ] Every Hadith includes exact collection name, book/number reference, and narrator.
  - [ ] Authenticity grading (`Sahih`, `Hasan`, etc.) strictly sourced from verified scholarly corpus—never AI-inferred.
- [ ] **Audio Recitations (`SCR-17`):**
  - [ ] Redistribution/streaming permissions verified for all bundled/CDN reciters (`DEC-002`).
  - [ ] Tested Surah `001`–`114` audio file mapping (no mismatched Surah audio files!).
- [ ] **Zakat & Fiqh Disclaimers (`SCR-31`, `SCR-13`, `SCR-28`):**
  - [ ] Educational disclaimer on Zakat Calculator, Madhhab notes, and Hijri astronomical estimation reviewed for clarity and humility.
