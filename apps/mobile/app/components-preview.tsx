import type { Locale, ThemeMode } from "@niyyahra/validation";
import { router } from "expo-router";
import type React from "react";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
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
  Switch,
  TasbihDial,
  TextInput,
  Toast,
  TonalContainer,
} from "../src/components";
import { useMobileFoundationTheme } from "../src/theme/ThemeProvider";

export default function MobileComponentPlaygroundScreen(): React.JSX.Element {
  const { theme, themePreference, resolvedTheme, locale, onChangeTheme, onChangeLocale, uiFont } =
    useMobileFoundationTheme();

  const [reduceMotion, setReduceMotion] = useState(false);
  const [searchValue, setSearchValue] = useState("STRUCTURAL_TEST_FIXTURE");
  const [currencyValue, setCurrencyValue] = useState("85000");
  const [notesValue, setNotesValue] = useState("Editorial multiline specimen.");
  const [chipsSelected, setChipsSelected] = useState<readonly string[]>(["pill"]);
  const [switchVal, setSwitchVal] = useState(true);
  const [activeTab, setActiveTab] = useState<PrimaryTabKey>("home");
  const [sectionTab, setSectionTab] = useState<"translation" | "tafsir" | "notes">("tafsir");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [positionSeconds, setPositionSeconds] = useState(84);
  const [tasbihCount, setTasbihCount] = useState(11);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.palette.bg.canvas }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <Button
            label="Back to Probe"
            variant="ghost"
            size="sm"
            onPress={() => {
              router.back();
            }}
          />
          <Badge label={`TASK-11 MOBILE • ${resolvedTheme.toUpperCase()}`} tone="accent" />
        </View>

        <Text style={[styles.title, { color: theme.palette.text.primary, fontFamily: uiFont("bold") }]}>
          Mobile Component Library Preview
        </Text>

        <View style={styles.controlsGap}>
          <SegmentedControl<ThemeMode>
            value={themePreference}
            onChange={onChangeTheme}
            options={[
              { value: "system", label: "System" },
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
          />
          <SegmentedControl<Locale>
            value={locale}
            onChange={onChangeLocale}
            options={[
              { value: "en", label: "EN" },
              { value: "bn", label: "BN" },
              { value: "ar", label: "AR" },
            ]}
          />
          <Switch checked={reduceMotion} onCheckedChange={setReduceMotion} label="Reduce Motion" />
        </View>

        <TonalContainer tone="primary">
          <View style={styles.stack}>
            <Text style={[styles.sectionTitle, { color: theme.palette.text.primary, fontFamily: uiFont("semibold") }]}>
              11.2 Core Primitives
            </Text>
            <View style={styles.wrapRow}>
              <Button label="Primary" variant="primary" onPress={() => { setToastOpen(true); }} />
              <Button label="Secondary" variant="secondary" onPress={() => { setSheetOpen(true); }} />
              <Button label="Reset" variant="destructive" onPress={() => { setConfirmOpen(true); }} />
              <Button label="Loading" loading />
            </View>
            <SearchInput value={searchValue} onChangeText={setSearchValue} />
            <TextInput label="Currency Specimen" variant="currency" value={currencyValue} onChangeText={setCurrencyValue} />
            <TextInput label="Notes Specimen" multiline value={notesValue} onChangeText={setNotesValue} />
            <FilterChipRow
              chips={[
                { id: "pill", label: "Pill Radius", selected: chipsSelected.includes("pill") },
                { id: "aa", label: "WCAG AA", selected: chipsSelected.includes("aa") },
              ]}
              onToggle={(id) => {
                setChipsSelected((prev) =>
                  prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
                );
              }}
            />
            <View style={styles.wrapRow}>
              <Badge label="On Time" tone="success" />
              <Badge label="Warning" tone="warning" />
              <Switch checked={switchVal} onCheckedChange={setSwitchVal} label="Toggle" />
            </View>
            <SkeletonLoader height={18} shape="pill" reduceMotion={reduceMotion} />
            <NotificationBanner message="Borderless tonal status callout." tone="info" />
            <EmptyState
              title="Empty Specimen"
              description="Calm single-action empty state."
              actionLabel="Show Toast"
              onAction={() => { setToastOpen(true); }}
            />
            <ErrorState title="Error Specimen" message="Calm recovery surface." onRetry={() => { setModalOpen(true); }} />
          </View>
        </TonalContainer>

        <TonalContainer tone="primary">
          <View style={styles.stack}>
            <Text style={[styles.sectionTitle, { color: theme.palette.text.primary, fontFamily: uiFont("semibold") }]}>
              11.3 Navigation, Lists & Overlays
            </Text>
            <EditorialTabs
              value={sectionTab}
              onChange={setSectionTab}
              reduceMotion={reduceMotion}
              tabs={[
                { value: "translation", label: "Translation" },
                { value: "tafsir", label: "Tafsir" },
                { value: "notes", label: "Notes" },
              ]}
            />
            <SettingsGroup title="Grouped Rows">
              <ListRow title="Static Specimen" subtitle="Zero borders, 52dp height" />
              <NavigationRow title="Overlay Drawer" valueText="Open" onPress={() => { setSheetOpen(true); }} />
            </SettingsGroup>
          </View>
        </TonalContainer>

        <PrayerCountdownHero
          nextPrayerName="Maghrib (Fixture)"
          countdownText="01:24:36"
          locationLabel="Dhaka"
          prayers={[{ id: "maghrib", name: "Maghrib", timeLabel: "17:14", isNext: true }]}
        />
        <PrayerTimeRow name="Maghrib" timeLabel="17:14" statusLabel="Next" statusTone="accent" active />
        <ArabicScriptureBlock text="STRUCTURAL_TEST_FIXTURE نص عربي" ayahMarker="﴿١﴾" />
        <AyahVerseRow
          surahLabel="STRUCTURAL_TEST_FIXTURE Surah"
          citationKey="001:001"
          arabicText="STRUCTURAL_TEST_FIXTURE عينة"
          ayahMarker="﴿١﴾"
          translationText="STRUCTURAL_TEST_FIXTURE translation specimen"
          active
          bookmarked
          onPlayPress={() => { setPlaying((p) => !p); }}
          onBookmarkPress={() => { setToastOpen(true); }}
        />
        <MiniAudioBar
          title="STRUCTURAL_TEST_FIXTURE Audio"
          subtitle="LTR timeline specimen"
          playing={playing}
          progressRatio={positionSeconds / 300}
          onTogglePlay={() => { setPlaying((p) => !p); }}
          onClose={() => { setPlaying(false); }}
        />
        <TonalContainer tone="primary">
          <View style={styles.stack}>
            <AudioScrubber positionSeconds={positionSeconds} durationSeconds={300} onSeek={setPositionSeconds} />
            <AudioTransportControls
              playing={playing}
              onTogglePlay={() => { setPlaying((p) => !p); }}
              onSeekDelta={(delta) => {
                setPositionSeconds((prev) => Math.min(300, Math.max(0, prev + delta)));
              }}
            />
          </View>
        </TonalContainer>
        <TasbihDial
          count={tasbihCount}
          target={33}
          onIncrement={() => {
            setTasbihCount((c) => (c >= 33 ? 0 : c + 1));
          }}
        />
        <ProgressRing value={18} max={30} label="18 / 30 Juz" />
        <MinimalBarChart
          title="Weekly Consistency Specimen"
          maxValue={5}
          data={[
            { id: "m", label: "Mon", value: 4, valueText: "4/5" },
            { id: "t", label: "Tue", value: 5, valueText: "5/5" },
            { id: "w", label: "Wed", value: 3, valueText: "3/5" },
          ]}
        />

        <Toast
          open={toastOpen}
          message="Toast specimen active"
          actionLabel="Undo"
          onAction={() => undefined}
          onDismiss={() => { setToastOpen(false); }}
        />
      </ScrollView>

      <BottomTabBar activeTab={activeTab} onSelectTab={setActiveTab} />

      <BottomSheet open={sheetOpen} title="Sheet Specimen" reduceMotion={reduceMotion} onDismiss={() => { setSheetOpen(false); }}>
        <ListRow title="Inside Sheet" subtitle="Safe area + drag handle" />
      </BottomSheet>

      <ModalDialog open={modalOpen} title="Dialog Specimen" onDismiss={() => { setModalOpen(false); }}>
        <ListRow title="Centered Dialog" />
      </ModalDialog>

      <ConfirmDialog
        open={confirmOpen}
        title="Reset Tasbih?"
        message="Reset specimen count to 0?"
        confirmLabel="Reset"
        onConfirm={() => {
          setTasbihCount(0);
          setConfirmOpen(false);
        }}
        onCancel={() => { setConfirmOpen(false); }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    padding: 20,
    gap: 20,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  title: {
    fontSize: 26,
    lineHeight: 34,
  },
  controlsGap: {
    gap: 10,
  },
  stack: {
    gap: 14,
  },
  sectionTitle: {
    fontSize: 18,
    lineHeight: 26,
  },
  wrapRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 10,
  },
});
