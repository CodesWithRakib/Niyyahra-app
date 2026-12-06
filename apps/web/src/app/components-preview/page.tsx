"use client";

import type { Locale, ThemeMode } from "@niyyahra/validation";
import Link from "next/link";
import type React from "react";
import { useState } from "react";
import {
  ArabicScriptureBlock,
  AudioScrubber,
  AudioTransportControls,
  AyahVerseRow,
  Badge,
  BottomSheet,
  BottomTabBar,
  Button,
  ConfirmDialog,
  EditorialSidebar,
  EditorialTabs,
  EmptyState,
  ErrorState,
  FilterChipRow,
  ListRow,
  MinimalBarChart,
  MiniAudioBar,
  ModalDialog,
  NavigationRow,
  NotificationBanner,
  PrayerCountdownHero,
  PrayerTimeRow,
  type PrimaryTabKey,
  ProgressRing,
  SearchInput,
  SegmentedControl,
  SettingsGroup,
  SkeletonLoader,
  Snackbar,
  Switch,
  TasbihDial,
  TextInput,
  Toast,
  TonalContainer,
} from "../../components";
import { useWebFoundation } from "../../context/AppFoundationContext";
import styles from "./page.module.css";

export default function WebComponentPlaygroundPage(): React.JSX.Element {
  const { preferences, resolvedTheme, setThemePreference, setLocalePreference } =
    useWebFoundation();

  const [reduceMotion, setReduceMotion] = useState(false);
  const [searchValue, setSearchValue] = useState("STRUCTURAL_TEST_FIXTURE");
  const [noteValue, setNoteValue] = useState("Editorial multiline specimen note.");
  const [currencyValue, setCurrencyValue] = useState("125000");
  const [selectedChips, setSelectedChips] = useState<readonly string[]>(["pill"]);
  const [switchChecked, setSwitchChecked] = useState(true);
  const [activeBottomTab, setActiveBottomTab] = useState<PrimaryTabKey>("home");
  const [sidebarItem, setSidebarItem] = useState("primitives");
  const [editorialTab, setEditorialTab] = useState<"translation" | "tafsir" | "notes">("tafsir");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [positionSeconds, setPositionSeconds] = useState(84);
  const [tasbihCount, setTasbihCount] = useState(11);

  return (
    <div className={styles.playgroundShell}>
      <div className={styles.sidebarColumn}>
        <EditorialSidebar
          activeItemId={sidebarItem}
          onSelectItem={setSidebarItem}
          headerSlot={
            <Link href="/probe" className={styles.backLink}>
              Back to Probe
            </Link>
          }
          groups={[
            {
              key: "practice",
              title: "Practice",
              items: [{ id: "primitives", label: "Core Primitives" }],
            },
            {
              key: "knowledge",
              title: "Knowledge",
              items: [{ id: "quran", label: "Quran Widgets" }],
            },
            {
              key: "growth",
              title: "Growth",
              items: [{ id: "charts", label: "Progress Charts" }],
            },
            {
              key: "account",
              title: "Account",
              items: [{ id: "overlays", label: "Overlays" }],
            },
          ]}
        />
      </div>

      <main className={styles.mainColumn}>
        <header className={styles.stackGap}>
          <div className={styles.controlStrip}>
            <Badge label={`TASK-11 PLAYGROUND • ${resolvedTheme.toUpperCase()}`} tone="accent" />
            <Link href="/probe" className={styles.backLink}>
              Probe Route
            </Link>
          </div>
          <h1 className={styles.heading}>Shared Component Library Preview</h1>
          <p className={styles.muted}>
            Internal parity verification surface using STRUCTURAL_TEST_FIXTURE data only.
          </p>

          <div className={styles.rowWrap}>
            <SegmentedControl<ThemeMode>
              accessibilityLabel="Preview theme mode"
              value={preferences.themeMode}
              onChange={(mode) => {
                void setThemePreference(mode);
              }}
              options={[
                { value: "system", label: "System" },
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
            />
            <SegmentedControl<Locale>
              accessibilityLabel="Preview locale"
              value={preferences.uiLocale}
              onChange={(loc) => {
                void setLocalePreference(loc);
              }}
              options={[
                { value: "en", label: "EN (LTR)" },
                { value: "bn", label: "BN (LTR)" },
                { value: "ar", label: "AR (RTL)" },
              ]}
            />
            <Switch
              checked={reduceMotion}
              onCheckedChange={setReduceMotion}
              label="Reduce Motion"
            />
          </div>
        </header>

        <TonalContainer tone="primary" testID="pg-primitives">
          <div className={styles.stackGap}>
            <h2 className={styles.sectionHeading}>11.2 Core Primitives</h2>
            <div className={styles.rowWrap}>
              <Button label="Primary" variant="primary" onPress={() => { setToastOpen(true); }} />
              <Button label="Secondary" variant="secondary" onPress={() => { setSnackbarOpen(true); }} />
              <Button label="Ghost" variant="ghost" size="sm" onPress={() => { setModalOpen(true); }} />
              <Button label="Reset" variant="destructive" onPress={() => { setConfirmOpen(true); }} />
              <Button label="Loading Lock" loading />
              <Button label="Disabled" disabled />
            </div>

            <SearchInput
              value={searchValue}
              onChangeText={setSearchValue}
              placeholder="Search fixture..."
            />
            <TextInput
              label="Currency Specimen"
              variant="currency"
              value={currencyValue}
              onChangeText={setCurrencyValue}
              helperText="Tabular numerals enabled"
            />
            <TextInput
              label="Multiline Notes Specimen"
              multiline
              value={noteValue}
              onChangeText={setNoteValue}
            />
            <TextInput
              label="Error Specimen"
              value=""
              onChangeText={() => undefined}
              error="Borderless error state with status fill"
            />

            <FilterChipRow
              chips={[
                { id: "pill", label: "Pill Geometry", selected: selectedChips.includes("pill") },
                { id: "aa", label: "WCAG AA", selected: selectedChips.includes("aa") },
                { id: "disabled", label: "Locked", disabled: true },
              ]}
              onToggle={(id) => {
                setSelectedChips((prev) =>
                  prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
                );
              }}
            />

            <div className={styles.rowWrap}>
              <Badge label="On Time" tone="success" />
              <Badge label="Calibration" tone="warning" />
              <Badge label="Error" tone="error" />
              <Badge label="Offline" tone="info" />
              <Switch checked={switchChecked} onCheckedChange={setSwitchChecked} label="Tonal Toggle" />
            </div>

            <SkeletonLoader height={18} shape="pill" reduceMotion={reduceMotion} />
            <NotificationBanner
              title="Fixture Notice"
              message="Borderless tonal status callout."
              tone="info"
              dismissible
              onDismiss={() => undefined}
            />
            <EmptyState
              title="Empty State Specimen"
              description="Concise calm guidance with one optional action."
              actionLabel="Trigger Toast"
              onAction={() => { setToastOpen(true); }}
            />
            <ErrorState
              title="Error Recovery Specimen"
              message="Calm retry surface."
              onRetry={() => { setSheetOpen(true); }}
            />
          </div>
        </TonalContainer>

        <TonalContainer tone="primary" testID="pg-navigation">
          <div className={styles.stackGap}>
            <h2 className={styles.sectionHeading}>11.3 Navigation, Lists &amp; Overlays</h2>
            <EditorialTabs
              value={editorialTab}
              onChange={setEditorialTab}
              reduceMotion={reduceMotion}
              tabs={[
                { value: "translation", label: "Translation" },
                { value: "tafsir", label: "Tafsir" },
                { value: "notes", label: "Notes" },
              ]}
            />
            <SettingsGroup title="Directory Specimen">
              <ListRow title="Static Row" subtitle="52px minHeight borderless list row" />
              <NavigationRow
                title="Navigation Row"
                valueText="RTL-aware"
                onPress={() => { setSheetOpen(true); }}
              />
            </SettingsGroup>
            <div className={styles.rowWrap}>
              <Button label="Open BottomSheet" variant="secondary" onPress={() => { setSheetOpen(true); }} />
              <Button label="Open ModalDialog" variant="secondary" onPress={() => { setModalOpen(true); }} />
              <Button label="Open ConfirmDialog" variant="destructive" onPress={() => { setConfirmOpen(true); }} />
            </div>
            <BottomTabBar activeTab={activeBottomTab} onSelectTab={setActiveBottomTab} />
          </div>
        </TonalContainer>

        <div className={styles.stackGap}>
          <PrayerCountdownHero
            nextPrayerName="Maghrib (Fixture)"
            countdownText="01:24:36"
            locationLabel="Dhaka"
            prayers={[
              { id: "fajr", name: "Fajr", timeLabel: "05:11" },
              { id: "maghrib", name: "Maghrib", timeLabel: "17:14", isNext: true },
            ]}
          />
          <PrayerTimeRow
            name="Maghrib"
            timeLabel="17:14"
            statusLabel="Next"
            statusTone="accent"
            active
          />
          <ArabicScriptureBlock
            text="STRUCTURAL_TEST_FIXTURE نص عربي مع التشكيل"
            ayahMarker="﴿١﴾"
          />
          <AyahVerseRow
            surahLabel="STRUCTURAL_TEST_FIXTURE Specimen"
            citationKey="001:001"
            arabicText="STRUCTURAL_TEST_FIXTURE عينة للعرض"
            ayahMarker="﴿١﴾"
            translationText="STRUCTURAL_TEST_FIXTURE translation specimen for contrast & layout verification."
            active
            bookmarked
            onPlayPress={() => { setPlaying((p) => !p); }}
            onBookmarkPress={() => { setToastOpen(true); }}
          />
          <MiniAudioBar
            title="STRUCTURAL_TEST_FIXTURE Audio Specimen"
            subtitle="LTR timeline specimen"
            playing={playing}
            progressRatio={positionSeconds / 300}
            onTogglePlay={() => { setPlaying((p) => !p); }}
            onClose={() => { setPlaying(false); }}
          />
          <TonalContainer tone="primary">
            <div className={styles.stackGap}>
              <AudioScrubber
                positionSeconds={positionSeconds}
                durationSeconds={300}
                onSeek={setPositionSeconds}
              />
              <AudioTransportControls
                playing={playing}
                onTogglePlay={() => { setPlaying((p) => !p); }}
                onSeekDelta={(delta) => {
                  setPositionSeconds((prev) => Math.min(300, Math.max(0, prev + delta)));
                }}
              />
            </div>
          </TonalContainer>
          <TasbihDial
            count={tasbihCount}
            target={33}
            phraseTitle="STRUCTURAL_TEST_FIXTURE Tasbih"
            onIncrement={() => {
              setTasbihCount((c) => (c >= 33 ? 0 : c + 1));
            }}
          />
          <div className={styles.rowWrap}>
            <ProgressRing value={18} max={30} label="18 / 30 Juz" />
          </div>
          <MinimalBarChart
            title="Weekly Consistency Specimen"
            maxValue={5}
            data={[
              { id: "mon", label: "Mon", value: 4, valueText: "4/5" },
              { id: "tue", label: "Tue", value: 5, valueText: "5/5" },
              { id: "wed", label: "Wed", value: 3, valueText: "3/5" },
              { id: "thu", label: "Thu", value: 5, valueText: "5/5" },
            ]}
          />
        </div>
      </main>

      <BottomSheet
        open={sheetOpen}
        title="Sheet Specimen"
        onDismiss={() => { setSheetOpen(false); }}
      >
        <p className={styles.muted}>Borderless 24px top radius drawer surface.</p>
      </BottomSheet>

      <ModalDialog
        open={modalOpen}
        title="Dialog Specimen"
        onDismiss={() => { setModalOpen(false); }}
      >
        <p className={styles.muted}>Focus-trapped modal surface with Escape restore.</p>
      </ModalDialog>

      <ConfirmDialog
        open={confirmOpen}
        title="Reset Tasbih Specimen?"
        message="Initial focus lands on Cancel."
        confirmLabel="Reset"
        onConfirm={() => {
          setTasbihCount(0);
          setConfirmOpen(false);
        }}
        onCancel={() => { setConfirmOpen(false); }}
      />

      <Toast
        open={toastOpen}
        message="Saved fixture preview state"
        actionLabel="Undo"
        onAction={() => undefined}
        onDismiss={() => { setToastOpen(false); }}
      />

      <Snackbar
        open={snackbarOpen}
        message="Snackbar inverse tone specimen"
        tone="inverse"
        onDismiss={() => { setSnackbarOpen(false); }}
      />
    </div>
  );
}
