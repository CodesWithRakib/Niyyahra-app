# SCR-31 — Zakat Calculator

## 1. Screen ID and Name
- **Screen ID:** `SCR-31`
- **Screen Name:** Zakat Calculator
- **Group:** G. Islamic Planner
- **Web Route:** `/planner/zakat`

## 2. Product Purpose
Provide a clear, mathematically transparent, customizable Zakat worksheet that helps users calculate annual Zakat (`2.5%`) against Gold or Silver Nisab standards while clearly stating all assumptions and reminding users to consult qualified scholars for complex cases.

## 3. Target User
Individuals calculating annual Zakat on cash, savings, gold/silver, investments, and business inventory.

## 4. Entry Points
- `SCR-28` (Islamic Calendar) -> `Zakat Calculator`.
- `SCR-29` (Ramadan Planner) -> `Zakat`.
- `SCR-06` (Home Dashboard) -> Planner hub.
- Desktop Sidebar -> `Zakat Calculator`.

## 5. Exit Points
- Back -> `SCR-28` / `SCR-06`.
- `Saved Calculations` sheet/tab -> view or export previous private snapshots.

## 6. Information Hierarchy
1. **Top Bar:** `Zakat Calculator` + Currency Selector (`BDT ৳`, `USD $`, `GBP £`, `EUR €`, `SAR`, etc.) + `Reset`.
2. **Educational & Fiqh Transparency Notice (Prominent, calm `info` strip):** *"Educational estimation tool. Scholars differ on certain asset categories (e.g., Silver vs. Gold Nisab, retirement accounts, jewelry). Consult a qualified scholar for complex portfolios."*
3. **Nisab Basis Selector:**
   - Standard toggle: **Silver Nisab (`612.36g` — classical Hanafi / broader charitable reach)** vs. **Gold Nisab (`87.48g`)** — with exact gram standard editable if user's scholar uses `85g` / `595g`!
   - Current metal price per gram input (pre-populated if live rate API is configured via `DEC-006`, or **explicit manual price input** with timestamp/manual indicator!).
   - Live calculated **Nisab Threshold** displayed clearly (e.g., `৳1,15,000` or `$7,200`).
4. **Asset Categories (Clean Structured Worksheet):**
   - Cash on hand & bank balances
   - Gold & Silver holdings (value or weight x rate)
   - Investments, stocks & zakatable savings (with helper tooltip explaining net zakatable portion vs. market value)
   - Business inventory & receivables expected to be collected
   - **Less: Eligible Short-Term Liabilities / Immediate Debts Due**
5. **Calculation Breakdown & Result Banner:**
   - Net Zakatable Wealth = `Assets - Liabilities`
   - Comparison vs. Nisab (`"Above Nisab"` -> `Zakat Due (2.5%): ৳12,500` | `"Below Nisab"` -> `No Zakat due based on entered figures`)
   - Lunar vs. Solar year rate toggle (`2.5%` Lunar default; optional `2.577%` Solar year note for transparency!).
6. **Save Private Snapshot / Export Summary** (stored locally only by default; encrypted/private if synced).

## 7. Detailed Layout Description
Editorial financial worksheet on `bg.canvas` with `surface.primary` clean grouped inputs. Rejects cartoon gold coin piles (`Preview-1` / `Preview-2` had coin stacks); uses crisp numeric alignment (`tabular-nums`), collapsible helper notes per asset line, and a sticky or prominent bottom/side Result Summary panel so users see the live calculation update as they type!

## 8. Component Placement
- Header: `StackHeader` + `CurrencySelectorChip` + `TextButton(Clear)`.
- Notice: `CalmInfoCallout` (Disclaimer).
- Nisab Block: `SegmentedControl(Silver | Gold)` + `RateInputRow` + `NisabResultLine`.
- Worksheet Form: `CurrencyInputRow` x5 with expandable `?` info helper per category.
- Result Summary: `ZakatSummaryPanel` (Net Wealth, Nisab Status, `2.5%` Result, `Save Snapshot` button).

## 9. Typography Rules
- All currency figures, gram weights, and Zakat totals use `tabular-nums`.
- Final Zakat Due: `displayMd` (`26px` SemiBold).

## 10. Color and Surface Usage
- Disclaimer banner: `status.infoBg` + `status.infoText`.
- Result panel: `brand.primary` deep emerald/forest highlight (`#174B3B` Light / `#193B33` Dark) with `#FFFCF5` / `#F3EBDC` crisp figures.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` worksheet sections, `#174B3B` result summary & CTA.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` worksheet sections, `#D7BF87` active Nisab selector & result figures.

## 13. Primary Actions
- Enter assets & liabilities -> live real-time Zakat computation.
- Switch Gold vs. Silver Nisab and enter/verify per-gram metal price.
- Save private annual snapshot (with optional Hijri year tag, e.g., `Ramadan 1447 AH`).

## 14. Secondary Actions
- Adjust gram standard (`87.48g` vs `85g` Gold; `612.36g` vs `595g` Silver) in `"Calculation Assumptions"` sheet.
- Export clean text/PDF summary locally for personal records.

## 15. Interactions and Gestures
- Numeric inputs sanitize invalid characters cleanly and treat empty fields as `0` without crashing.
- Helper `?` icons expand concise plain-language explanations inline (never obscuring the input).

## 16. Navigation Behavior
Warns gently if user leaves with unsaved non-zero figures unless saved or cleared, OR auto-persists draft values locally in SQLite so switching away to check a note doesn't wipe the form! (Auto-saving draft locally is far better UX!)

## 17. Data Requirements
- Pure deterministic financial math in `@niyyahra/domain` (using integer minor units / decimal-safe arithmetic to prevent floating-point drift!).
- Local SQLite `zakat_draft` + `zakat_snapshots` (`currency`, `nisab_basis`, `metal_rate`, `assets_json`, `liabilities`, `net_wealth`, `zakat_due`, `hijri_year`, `created_at`).
- Optional cached metal price endpoint (`DEC-006`) with clear `"Last updated"` or `"Manual rate"` badge.

## 18. Loading State
If live metal rates are enabled and fetching: shows subtle `"Checking reference rates..."` without blocking manual rate entry.

## 19. Empty State
Initial form starts cleanly at `0` with clear placeholder hints (`"0.00"`).

## 20. Error State
If live metal rate API is unreachable or offline: `"Live gold/silver rates unavailable offline. Enter your local market price per gram below."`

## 21. Offline State
100% functional offline using manual metal price entry (or last cached metal rate with date clearly labeled!).

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Uses `decimal-pad` keyboard for numeric currency inputs.

## 24. Mobile Web Behavior
Sticky compact bottom summary bar showing `Zakat Due: ৳12,500` that expands into full breakdown on tap.

## 25. Tablet Behavior
2-column worksheet (Inputs left, Live Breakdown & Disclaimer right).

## 26. Desktop Behavior
`960px` two-column financial worksheet: Left `58%` Nisab & Asset inputs; Right `42%` sticky live `Calculation Breakdown`, `Assumptions`, and `Saved Snapshots`.

## 27. Accessibility Requirements
- Every input has explicit currency prefix/suffix announced (`"Cash and bank balances in BDT"`).
- Result updates politely via `aria-live="polite"` on summary total.

## 28. Analytics Events
- Strictly **never** transmit user asset values, currency amounts, or calculated Zakat due externally! Only optional anonymous `zakat_calculator_opened`.

## 29. Acceptance Criteria
- [ ] Zero floating-point rounding bugs (`0.1 + 0.2` issues avoided via decimal/integer cents math).
- [ ] Works 100% offline with manual Gold/Silver per-gram price entry.
- [ ] Displays explicit calculation assumptions (`87.48g/612.36g` configurable, `2.5%` rate) and educational disclaimer.
- [ ] Zero personal financial amounts ever logged to telemetry or crash reports.

## 30. Dependencies and Open Questions
- Pending `DEC-006` (selection & API key for optional live gold/silver spot-price feed in BDT/USD/GBP/etc.).
