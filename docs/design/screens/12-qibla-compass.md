# SCR-12 — Qibla Compass

## 1. Screen ID and Name
- **Screen ID:** `SCR-12`
- **Screen Name:** Qibla Compass
- **Group:** C. Prayer & Qibla
- **Web Route:** `/prayer/qibla`

## 2. Product Purpose
Help users determine the accurate Qibla direction toward the Kaaba in Makkah (`21.4225° N, 39.8262° E`) using great-circle spherical geometry combined with device magnetometer sensors on Android—and honest, accurate static bearing + landmark/sun reference fallbacks on devices without compass sensors or Desktop Web.

## 3. Target User
Travelers, hotel/office guests, and daily users verifying prayer orientation.

## 4. Entry Points
- `SCR-09` (Prayer Times) -> Qibla icon button.
- `SCR-06` (Home Dashboard) -> Qibla quick action.
- Desktop Sidebar -> `Qibla`.

## 5. Exit Points
- Back to `SCR-09` / `SCR-06`.
- Tap Location badge -> `SCR-04` (Location Setup).

## 6. Information Hierarchy
1. Top Bar (`Qibla Direction` + Calibration/Help info button + Location chip).
2. Numeric Qibla Bearing & Distance (`277.6° W · ~5,180 km to Makkah`).
3. Precision Compass Dial (rotating compass rose + crisp Kaaba/Qibla pointer needle; alignment pulse/highlight when within `±3°`).
4. Sensor Accuracy & Interference Guidance Pill (`"High accuracy"` / `"Magnetic interference detected — move in a figure-8"` / `"Static Bearing Mode (No Compass Sensor)"`).

## 7. Detailed Layout Description
Centered, serene precision instrument layout. Rejects heavy 3D golden clip-art illustrations in favor of a **minimal editorial geometric compass dial** with crisp degree ticks, cardinal markers (`N, E, S, W`), a subtle botanical-emerald/gold alignment arc, and a refined minimal Kaaba directional marker at the Qibla azimuth.

## 8. Component Placement
- Header: `StackHeader` + `LocationPill` (`Dhaka, BD`) + `InfoButton(Calibration Guide)`.
- Bearing Header: `NumericBearingReadout` (`277.6°`, cardinal label, distance in km).
- Center Instrument: `QiblaCompassDial` (`280px–320px` SVG/Canvas dial).
- Footer Status: `SensorStatusBanner` + `Calibrate` modal trigger (or `True North / Map Reference` note on Desktop Web).

## 9. Typography Rules
- Bearing Angle: `displayLg` (`36px`, `tabular-nums`).
- Cardinal & Distance: `bodyMd` (`text.secondary`).

## 10. Color and Surface Usage
- Dial sits cleanly on `bg.canvas` (Light) or deep `surface.primary` circle (Dark) with crisp `1px` degree ticks.
- **Aligned State (`<= ±3°`):** Pointer and alignment ring subtly illuminate in `brand.primary` (`#174B3B`) / `accent.decorative` (`#D7BF87`) with gentle calm label `"Facing Qibla"`.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` compass face, `#174B3B` needle & aligned ring, `#B69A61` cardinal Qibla marker.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` compass face, `#D7BF87` needle & aligned ring, `#F3EBDC` degree labels.

## 13. Primary Actions
- Hold phone flat (`pitch/roll` level indicator inside dial encourages horizontal leveling for accurate magnetometer readings).
- Tap **Calibration Guide** (`SCR-12` bottom sheet) showing clean figure-8 motion diagram and warning about magnetic phone cases/metal desks.

## 14. Secondary Actions
- Tap Location pill -> `SCR-04` to update coordinates while traveling.
- On Web / Sensorless devices: switch between **True North Bearing Diagram** and **Sun/Shadow Reference Info** (or optional external map direction link).

## 15. Interactions and Gestures
- Smooth low-pass filtered rotation (`expo-sensors` Magnetometer + Accelerometer tilt compensation / Android rotation vector) to eliminate needle jitter.
- Gentle single haptic pulse on Android when entering the `±3°` Qibla alignment cone (throttled so it never buzzes continuously).

## 16. Navigation Behavior
Stops sensor listeners immediately on screen blur/unmount to preserve battery.

## 17. Data Requirements
- Great-circle forward azimuth calculation (`atan2` spherical trigonometry) in `@niyyahra/domain` from user `(lat, lon)` to Kaaba `(21.4225, 39.8262)`.
- Device magnetometer sensor stream on Android (and Web `DeviceOrientationEvent` only where browser supports absolute heading).

## 18. Loading State
Brief `"Initializing compass sensor..."` (`< 300ms`).

## 19. Empty State
If location is missing: prompts `"Set your location first to compute Qibla bearing"` -> `SCR-04`.

## 20. Error State
If Android device lacks a magnetometer (`Magnetometer.isAvailableAsync() === false`): immediately switches cleanly to **Static Bearing Mode** displaying `"277.6° from True North"` with compass rose and clear explanation—never spins aimlessly at `0°`!

## 21. Offline State
100% functional offline (math + hardware sensors require zero network).

## 22. Permission-Denied State
If Web iOS/Android browser requires orientation permission or denies sensor access, displays Static Bearing Mode with `"Enable orientation sensor"` button or True North guide.

## 23. Android-Specific Behavior
Uses fused orientation / magnetometer + accelerometer with magnetic declination correction (`World Magnetic Model` / `expo-location` heading where available) so needle points to True North rather than drifting in high-declination regions!

## 24. Mobile Web Behavior
Attempts `deviceorientationabsolute` where available; falls back cleanly to Static True-North Bearing mode if unsupported.

## 25. Tablet Behavior
Centered larger dial (`340px`) with bearing details beside/below.

## 26. Desktop Behavior
Explicitly renders **Static True-North Qibla Reference** (Desktop laptops lack reliable compass sensors): displays exact azimuth (`277.6° W from True North`), distance to Makkah, reverse Qibla note, and optional sun-azimuth/landmark orientation guidance—honest platform behavior without pretending to have a live compass!

## 27. Accessibility Requirements
- Screen reader announces live heading offset gently on request (`"Qibla is 277.6 degrees West. Turn 18 degrees right."`) without spamming every frame.

## 28. Analytics Events
- `qibla_opened` (`sensor_available: boolean`).

## 29. Acceptance Criteria
- [ ] Great-circle Qibla angle verified against standard reference coordinates (e.g., Dhaka `277.6°`, London `119.0°`) in `@niyyahra/domain` unit tests.
- [ ] Sensor listeners cleanly unsubscribe on exit.
- [ ] Desktop Web and sensorless Android phones display honest Static Bearing Mode rather than frozen broken needles.

## 30. Dependencies and Open Questions
- Verify magnetic declination lookup library (`geomagnetism` / native Android `GeomagneticField`) for True North correction on Android.
