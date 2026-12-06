# NIYYAHRA — Bundled Open-Source Font Attributions

**Document ID:** `DES-014`  
**Related:** [TYPOGRAPHY.md](./TYPOGRAPHY.md), [SCR-36 Privacy & About](./screens/36-privacy-about.md)

---

NIYYAHRA bundles four open-source font families locally across Android (`@expo-google-fonts/*`, `.ttf` loaded offline via `expo-font`) and Web (`@fontsource/*`, self-hosted `.woff2`/`.woff`) so Arabic sacred text, Bangla translations, and English typography render deterministically without runtime font CDN dependencies.

All four families are licensed under the **SIL Open Font License, Version 1.1 (`OFL-1.1`)** (with Expo/Fontsource packaging wrappers licensed `MIT`). Reserved Font Names remain with their respective copyright holders.

| Font Family | Package Versions (Mobile / Web) | Copyright & Upstream Notice | License |
| :--- | :--- | :--- | :--- |
| **Manrope** | `@expo-google-fonts/manrope@0.4.3` / `@fontsource/manrope@5.3.1` | Copyright 2018 The Manrope Project Authors (`https://github.com/googlefonts/manrope`) | `SIL OFL 1.1` |
| **Noto Sans Bengali** | `@expo-google-fonts/noto-sans-bengali@0.4.4` / `@fontsource/noto-sans-bengali@5.3.0` | Copyright 2022 The Noto Project Authors (`https://github.com/notofonts/bengali`) | `SIL OFL 1.1` |
| **Noto Naskh Arabic** | `@expo-google-fonts/noto-naskh-arabic@0.4.5` / `@fontsource/noto-naskh-arabic@5.3.0` | Copyright 2022 The Noto Project Authors (`https://github.com/notofonts/arabic`) | `SIL OFL 1.1` |
| **Amiri** | `@expo-google-fonts/amiri@0.4.1` / `@fontsource/amiri@5.3.0` | Copyright 2010-2022 The Amiri Project Authors (`https://github.com/aliftype/amiri`) | `SIL OFL 1.1` |

This attribution table must remain preserved in `docs/design/` and surfaced in `SCR-36` Open-Source Attributions alongside GeoNames `CC BY 4.0`.
