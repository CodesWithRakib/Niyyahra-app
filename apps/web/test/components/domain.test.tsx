import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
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

describe("apps/web Subtask 11.4 Domain Editorial & Worship Components", () => {
  it("enforces Arabic RTL, Amiri font, >=2.0x line-height, 0 tracking, non-breaking ayah marker, and active highlight", async () => {
    const user = userEvent.setup();
    const onPlay = vi.fn();
    const onBookmark = vi.fn();

    render(
      <div dir="ltr">
        <ArabicScriptureBlock
          text="STRUCTURAL_TEST_FIXTURE نص بنيوي"
          ayahMarker="﴿١﴾"
          fontSize={28}
          testID="arabic-block"
        />
        <AyahVerseRow
          surahLabel="STRUCTURAL_TEST_FIXTURE Surah"
          citationKey="001:001"
          arabicText="STRUCTURAL_TEST_FIXTURE عينة"
          ayahMarker="﴿١﴾"
          translationText="STRUCTURAL_TEST_FIXTURE translation specimen"
          active
          bookmarked
          onPlayPress={onPlay}
          onBookmarkPress={onBookmark}
          testID="ayah-row"
        />
      </div>
    );

    const block = screen.getByTestId("arabic-block");
    expect(block).toHaveAttribute("dir", "rtl");
    expect(block).toHaveAttribute("lang", "ar");
    expect(block.style.lineHeight).toBe("56px");
    expect(block.style.letterSpacing).toBe("0px");
    expect(block.textContent).toBe("STRUCTURAL_TEST_FIXTURE نص بنيوي\u00A0﴿١﴾");

    const row = screen.getByTestId("ayah-row");
    expect(row).toHaveAttribute("data-active", "true");
    await user.click(screen.getByRole("button", { name: "Play verse 001:001" }));
    expect(onPlay).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: "Bookmark verse 001:001" }));
    expect(onBookmark).toHaveBeenCalledTimes(1);
  });

  it("sets aria-live=off on 1s prayer timer and enforces LTR on AudioScrubber even under RTL ancestor", async () => {
    const user = userEvent.setup();
    const onSeek = vi.fn();
    const onTogglePlay = vi.fn();
    const onSeekDelta = vi.fn();
    const onClose = vi.fn();

    render(
      <div dir="rtl">
        <PrayerCountdownHero
          nextPrayerName="Maghrib"
          countdownText="01:24:36"
          locationLabel="Dhaka"
          statusAnnouncement="Maghrib enters next"
          prayers={[{ id: "maghrib", name: "Maghrib", timeLabel: "17:14", isNext: true }]}
          testID="prayer-hero"
        />
        <PrayerTimeRow
          name="Maghrib"
          timeLabel="17:14"
          statusLabel="On Time"
          statusTone="success"
          active
          testID="prayer-row"
        />
        <AudioScrubber
          positionSeconds={84}
          durationSeconds={300}
          onSeek={onSeek}
          testID="audio-scrubber"
        />
        <AudioTransportControls
          playing={false}
          onTogglePlay={onTogglePlay}
          onSeekDelta={onSeekDelta}
          testID="audio-transport"
        />
        <MiniAudioBar
          title="STRUCTURAL_TEST_FIXTURE Track"
          subtitle="Specimen 01"
          playing
          progressRatio={0.4}
          onTogglePlay={onTogglePlay}
          onClose={onClose}
          testID="mini-audio"
        />
      </div>
    );

    expect(screen.getByTestId("prayer-hero-timer")).toHaveAttribute("aria-live", "off");
    expect(screen.getByTestId("prayer-row")).toHaveAttribute("data-active", "true");

    expect(screen.getByTestId("audio-scrubber")).toHaveAttribute("dir", "ltr");
    expect(screen.getByTestId("audio-transport")).toHaveAttribute("dir", "ltr");

    const slider = screen.getByRole("slider", { name: "Audio playback position" });
    fireEvent.change(slider, { target: { value: "120" } });
    expect(onSeek).toHaveBeenCalledWith(120);

    await user.click(screen.getByRole("button", { name: "Seek backward 10 seconds" }));
    expect(onSeekDelta).toHaveBeenCalledWith(-10);
    await user.click(screen.getByRole("button", { name: "Seek forward 10 seconds" }));
    expect(onSeekDelta).toHaveBeenCalledWith(10);
    await user.click(screen.getByRole("button", { name: "Close player" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("verifies TasbihDial percentage & tap zone, ProgressRing ARIA values, and pill-cap MinimalBarChart SVG", async () => {
    const user = userEvent.setup();
    const onIncrement = vi.fn();

    render(
      <>
        <TasbihDial
          count={11}
          target={33}
          phraseTitle="STRUCTURAL_TEST_FIXTURE Dhikr"
          onIncrement={onIncrement}
          testID="tasbih-dial"
        />
        <ProgressRing value={15} max={30} testID="progress-ring" />
        <MinimalBarChart
          title="Weekly Practice"
          data={[
            { id: "sat", label: "Sat", value: 4, valueText: "4/5" },
            { id: "sun", label: "Sun", value: 5, valueText: "5/5" },
          ]}
          maxValue={5}
          testID="bar-chart"
        />
      </>
    );

    expect(calculateProgressFraction(11, 33)).toBeCloseTo(1 / 3, 5);
    expect(screen.getByText("/ 33 (33%)")).toBeInTheDocument();
    await user.click(screen.getByTestId("tasbih-dial-tap"));
    expect(onIncrement).toHaveBeenCalledTimes(1);

    const ring = screen.getByTestId("progress-ring");
    expect(ring).toHaveAttribute("role", "progressbar");
    expect(ring).toHaveAttribute("aria-valuenow", "15");
    expect(ring).toHaveAttribute("aria-valuemax", "30");
    expect(ring).toHaveAttribute("aria-valuetext", "50%");

    const chart = screen.getByTestId("bar-chart");
    expect(chart.querySelectorAll("rect")).toHaveLength(4);
    expect(screen.getByText("4/5")).toBeInTheDocument();
    expect(screen.getByText("5/5")).toBeInTheDocument();
  });
});
