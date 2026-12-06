# SCR-04 — Location Setup

## 1. Screen ID and Name
- **Screen ID:** `SCR-04`
- **Screen Name:** Location Setup
- **Group:** A. Onboarding & Setup
- **Web Route:** `/onboarding/location` (also accessible from `/prayer/settings`)

## 2. Product Purpose
Establish accurate geographic coordinates and IANA timezone for astronomical prayer time calculation and Qibla bearing—supporting both one-tap device GPS and privacy-respecting manual city selection.

## 3. Target User
New users completing onboarding or existing users updating their city while traveling.

## 4. Entry Points
- `SCR-03` (Language Selection) -> `Continue`.
- `SCR-13` (Prayer Settings) -> `Change Location`.
- `SCR-09` (Prayer Times) -> Location header badge.

## 5. Exit Points
- **Onboarding Mode (`Continue`):** Navigates to `SCR-05` (Prayer Preferences).
- **Settings/Edit Mode (`Confirm Location`):** Returns to `SCR-13` or `SCR-09` and immediately recalculates prayer times.

## 6. Information Hierarchy
1. Step indicator (`Step 2 of 3` in onboarding) + Back button.
2. Title (`Set Your Location`) and transparent privacy note (`"Used locally to calculate prayer times and Qibla direction. Never shared for advertising."`).
3. Primary option: **Use Current Location** (GPS / Browser Geolocation).
4. Divider (`OR`) + **Search City Manually** input powered by offline 10,000+ city gazetteer.
5. Selected Location Preview (City, Country, Coordinates summary, IANA Timezone) + `Continue` CTA.

## 7. Detailed Layout Description
Clean single-column editorial setup screen. Avoids noisy cartoon cityscapes behind buttons. When the user taps the pill manual search input, results appear cleanly inline as borderless whitespace-separated rows (`Dhaka, Bangladesh — Asia/Dhaka`, `Chittagong, Bangladesh`, etc.) without needing an internet connection.

## 8. Component Placement
- Top: `OnboardingHeader` (`Step 2 of 3`).
- Upper Body: `SecondaryTonalPillButton` (`Use My Location` with compass/pin icon).
- Middle: `SearchInput` (`Search city or country...`) + live `CityResultList`.
- Lower Body: `SelectedLocationBadge` + `PrimaryButton` (`Continue` — disabled until a valid location is confirmed).

## 9. Typography Rules
- Title: `displayMd` (`26px/34px`).
- City result name: `bodyLg` SemiBold; Country & timezone subtitle: `bodySm` (`text.secondary`).

## 10. Color and Surface Usage
- Search input uses full-radius `pill` shape on `surface.subtle` (or `surface.muted` inside sheets) with zero border, shifting to `surface.elevated` on focus.
- Confirmed location displays subtle `status.successBg` banner with checkmark.

## 11. Light Theme Behavior
`#F5F1E8` background, `#FFFCF5` search surface, `#174B3B` GPS/Continue buttons.

## 12. Dark Theme Behavior
`#102E28` background, `#193B33` search surface, `#D7BF87` CTA & focus ring.

## 13. Primary Actions
- **Use My Location:** Requests foreground one-time location (`ACCESS_COARSE_LOCATION` / `ACCESS_FINE_LOCATION` on Android; `navigator.geolocation` on Web) and reverse-geocodes locally against the bundled city gazetteer (or online geocoder when available).
- **Manual City Selection:** Selects city from offline SQLite/JSON gazetteer and populates coordinates + timezone.
- **Continue:** Persists `latitude`, `longitude`, `city_name`, `country_code`, `iana_timezone`, `location_mode` (`gps` | `manual`).

## 14. Secondary Actions
- **Enter Custom Coordinates (Lat/Lon):** Expandable link below search for remote/rural users not listed in gazetteer.

## 15. Interactions and Gestures
- Typing filters offline gazetteer instantly (`debounce 80ms`, prefix + fuzzy match).
- Selecting a city dismisses soft keyboard and focuses the `Continue` CTA.

## 16. Navigation Behavior
If entered from `SCR-13` / `SCR-09`, `Continue` saves and pops back (`router.back()`) instead of advancing to `SCR-05`.

## 17. Data Requirements
- Local bundled gazetteer (`cities.sqlite` / compressed index: city, ASCII name, country, lat, lon, timezone).
- Saves to `user_preferences` and triggers `recalculatePrayerTimes()`.

## 18. Loading State
While acquiring GPS fix, `Use My Location` button shows inline spinner + `"Detecting location..."` with a `Cancel` option if GPS takes > `5s`.

## 19. Empty State
If city search query returns zero matches: `"No matching city found in offline directory. Try a nearby major city or enter coordinates manually."` + `Enter Coordinates` button.

## 20. Error State
If GPS hardware times out or browser lacks HTTPS geolocation: shows calm inline warning `"Could not acquire GPS signal. Please search your city manually below."`

## 21. Offline State
Manual city search and local reverse-geocoding (nearest-city KD-tree / bounding box lookup on coordinates) work **100% offline**.

## 22. Permission-Denied State
If OS location permission is denied or `"Don't Ask Again"` is active:
- Displays non-blocking info note: `"Location permission is off. Select your city manually below—prayer times will remain accurate for that city."`
- On Settings re-entry, offers an optional `"Open Device Settings"` link alongside manual search.

## 23. Android-Specific Behavior
Uses `expo-location` (`Accuracy.Balanced` first to avoid slow cold GPS lock, coarse/city precision sufficient for prayer times). Never requests background location (`ACCESS_BACKGROUND_LOCATION`) in v1.0—respecting strict Google Play privacy policy!

## 24. Mobile Web Behavior
Search input scrolls cleanly into view when virtual keyboard opens.

## 25. Tablet Behavior
Centered `560px` column.

## 26. Desktop Behavior
Centered `560px` column; keyboard `ArrowDown` / `ArrowUp` / `Enter` navigates city autocomplete list.

## 27. Accessibility Requirements
- Search input has `aria-autocomplete="list"`, live region announcing result count (`"12 cities found"`).
- Permission rationale presented before triggering OS prompt.

## 28. Analytics Events
- `location_configured` (`mode: 'gps' | 'manual' | 'coordinates'`, never logs raw lat/lon!).

## 29. Acceptance Criteria
- [ ] User can search and pick Dhaka, London, Makkah, or 10,000+ global cities completely offline.
- [ ] Denying GPS permission never blocks progression to `SCR-05`.
- [ ] No background location permission is requested on Android.

## 30. Dependencies and Open Questions
- Bundle size check for offline city gazetteer (`<= 1.5 MB` compressed).
