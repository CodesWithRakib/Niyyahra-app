import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import {
  ArabicScriptureBlock,
  AudioScrubber,
  AudioTransportControls,
  AyahVerseRow,
  calculateProgressFraction,
  MinimalBarChart,
  MiniAudioBar,
  PrayerCountdownHero,
  PrayerTimeRow,
  ProgressRing,
  TasbihDial,
} from "../../src/components/domain";
import { MobileThemeProvider } from "../../src/theme/ThemeProvider";

describe("apps/mobile Subtask 11.4 Domain Editorial & Worship Components", () => {
  it("renders Amiri Arabic scripture with >=2.0x lineHeight, 0 letterSpacing, non-breaking marker, and Ayah actions", async () => {
    const onPlay = jest.fn();
    const onBookmark = jest.fn();

    await render(
      <MobileThemeProvider
        themePreference="light"
        locale="en"
        onChangeTheme={jest.fn()}
        onChangeLocale={jest.fn()}
      >
        <ArabicScriptureBlock
          text="STRUCTURAL_TEST_FIXTURE نص"
          ayahMarker="﴿١﴾"
          fontSize={28}
          testID="mob-arabic"
        />
        <AyahVerseRow
          surahLabel="STRUCTURAL_TEST_FIXTURE Surah"
          citationKey="001:001"
          arabicText="STRUCTURAL_TEST_FIXTURE عينة"
          ayahMarker="﴿١﴾"
          translationText="STRUCTURAL_TEST_FIXTURE translation"
          active
          onPlayPress={onPlay}
          onBookmarkPress={onBookmark}
          testID="mob-ayah"
        />
      </MobileThemeProvider>
    );

    const arabic = screen.getByTestId("mob-arabic");
    expect(arabic.props.accessibilityLanguage).toBe("ar");
    expect(arabic.props.children).toBe("STRUCTURAL_TEST_FIXTURE نص\u00A0﴿١﴾");
    expect(arabic.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          fontFamily: "Amiri_400Regular",
          fontSize: 28,
          lineHeight: 56,
          letterSpacing: 0,
          writingDirection: "rtl",
        }),
      ])
    );

    await fireEvent.press(screen.getByLabelText("Play verse 001:001"));
    expect(onPlay).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByLabelText("Bookmark verse 001:001"));
    expect(onBookmark).toHaveBeenCalledTimes(1);
  });

  it("sets accessibilityLiveRegion=none on 1s prayer countdown and keeps AudioScrubber LTR in Arabic UI", async () => {
    const onSeek = jest.fn();
    const onTogglePlay = jest.fn();
    const onSeekDelta = jest.fn();
    const onClose = jest.fn();

    await render(
      <MobileThemeProvider
        themePreference="dark"
        locale="ar"
        onChangeTheme={jest.fn()}
        onChangeLocale={jest.fn()}
      >
        <PrayerCountdownHero
          nextPrayerName="الفجر"
          countdownText="01:24:36"
          locationLabel="Dhaka"
          prayers={[{ id: "fajr", name: "Fajr", timeLabel: "05:11" }]}
          testID="mob-prayer-hero"
        />
        <PrayerTimeRow
          name="Fajr"
          timeLabel="05:11"
          statusLabel="On Time"
          statusTone="success"
          active
          testID="mob-prayer-row"
        />
        <AudioScrubber
          positionSeconds={60}
          durationSeconds={240}
          onSeek={onSeek}
          testID="mob-scrubber"
        />
        <AudioTransportControls
          playing={false}
          onTogglePlay={onTogglePlay}
          onSeekDelta={onSeekDelta}
          testID="mob-transport"
        />
        <MiniAudioBar
          title="STRUCTURAL_TEST_FIXTURE Audio"
          subtitle="Specimen 02"
          playing={false}
          progressRatio={0.25}
          onTogglePlay={onTogglePlay}
          onClose={onClose}
          testID="mob-mini-audio"
        />
      </MobileThemeProvider>
    );

    const timer = screen.getByTestId("mob-prayer-hero-timer");
    expect(timer.props.accessibilityLiveRegion).toBe("none");

    expect(screen.getByTestId("mob-scrubber").props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ direction: "ltr" })])
    );
    expect(screen.getByTestId("mob-transport").props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ direction: "ltr" })])
    );

    await fireEvent.press(screen.getByLabelText("Seek backward 10 seconds"));
    expect(onSeekDelta).toHaveBeenCalledWith(-10);
    await fireEvent.press(screen.getByLabelText("Seek forward 10 seconds"));
    expect(onSeekDelta).toHaveBeenCalledWith(10);
    await fireEvent.press(screen.getByLabelText("Close player"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders SVG TasbihDial, ProgressRing, and MinimalBarChart with accessible values", async () => {
    const onIncrement = jest.fn();

    await render(
      <MobileThemeProvider
        themePreference="light"
        locale="en"
        onChangeTheme={jest.fn()}
        onChangeLocale={jest.fn()}
      >
        <TasbihDial
          count={22}
          target={33}
          onIncrement={onIncrement}
          testID="mob-tasbih"
        />
        <ProgressRing value={3} max={5} testID="mob-ring" />
        <MinimalBarChart
          title="Weekly Focus"
          data={[
            { id: "d1", label: "Sat", value: 3, valueText: "3/5" },
            { id: "d2", label: "Sun", value: 5, valueText: "5/5" },
          ]}
          maxValue={5}
          testID="mob-chart"
        />
      </MobileThemeProvider>
    );

    expect(calculateProgressFraction(22, 33)).toBeCloseTo(2 / 3, 5);
    expect(screen.getByText("/ 33 (67%)")).toBeTruthy();

    await fireEvent.press(screen.getByTestId("mob-tasbih-tap"));
    expect(onIncrement).toHaveBeenCalledTimes(1);

    const ring = screen.getByTestId("mob-ring");
    expect(ring.props.accessibilityRole).toBe("progressbar");
    expect(ring.props.accessibilityValue).toEqual({ min: 0, max: 5, now: 3, text: "60%" });

    expect(screen.getByText("3/5")).toBeTruthy();
    expect(screen.getByText("5/5")).toBeTruthy();
  });
});
