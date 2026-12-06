# NIYYAHRA — Iconography & Visual Restraint Guidelines

**Document ID:** `DES-007`  
**Related:** [BRAND-GUIDELINES.md](./BRAND-GUIDELINES.md), [COMPONENT-LIBRARY.md](./COMPONENT-LIBRARY.md)

---

## 1. Iconography System
- **Library:** **Lucide Icons** (clean, open-source MIT, consistent geometry across React Web `lucide-react` and React Native `lucide-react-native`), supplemented by minimal custom SVG icons strictly for NIYYAHRA-specific Islamic concepts where Lucide lacks precision (e.g., Qibla Kaaba bearing glyph, Hijri crescent-calendar glyph, Tasbih bead ring, Prayer posture/status dot).
- **Stroke & Geometry:**
  - Standard stroke width: `1.75px` (`2px` at `16px` mini size).
  - Rounded line caps and joins to harmonize with Manrope and Amiri curves.
  - Standard sizes: `16px` (inline metadata), `20px` (list rows/buttons), `24px` (bottom nav / header actions), `32px` (empty state accents).
- **Active vs. Inactive States:** Bottom navigation uses subtle color shift (`icon.muted` -> `brand.primary`) + subtle pill background tint (`accent.tint`) or `2px` stroke emphasis rather than loud multi-color fills.

---

## 2. Illustration & Photography Policy
To honor the **Premium Editorial** direction and avoid generic Islamic app tropes:
1. **No Clip-Art Mosques, Glowing Crescents, or Cartoon Characters:** Unlike early concept previews (`Preview-1` / `Preview-2`), production screens must **not** place repetitive faded mosque silhouettes or gold coin clip-art inside widgets (e.g., Zakat Calculator, Splash, or Onboarding).
2. **Permitted Visual Accents:**
   - Subtle **low-opacity geometric motifs** (e.g., restrained octagonal/star-lattice corner watermark at `<= 5%` opacity on Welcome/Splash only, without visible container borders).
   - **Typographic art:** Refined Arabic calligraphy headers (Surah names, *Bismillah*) rendered cleanly as the visual centerpiece.
   - **Data-driven geometric visuals:** Precision Qibla compass dial (`SCR-12`), clean circular progress rings (`SCR-07`, `SCR-19`, `SCR-21`), and minimalist line charts (`SCR-33`).
3. **Empty States:** Use a single `32px` muted icon inside a `56px` subtle `surface.subtle` circle paired with calm editorial copy and a single clear CTA—never oversized illustrations.
