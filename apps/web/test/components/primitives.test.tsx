import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  FilterChipRow,
  NotificationBanner,
  SearchInput,
  SegmentedControl,
  SkeletonLoader,
  Switch,
  TextInput,
  TonalContainer,
} from "../../src/components/primitives";

describe("apps/web Subtask 11.2 Core Primitives", () => {
  it("renders Button variants, preserves label node when loading, and blocks disabled presses", async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();

    const { rerender } = render(
      <Button label="Save Routine" variant="primary" size="md" onPress={onPress} testID="btn-save" />
    );

    const button = screen.getByTestId("btn-save");
    expect(button).toHaveAttribute("aria-busy", "false");
    await user.click(button);
    expect(onPress).toHaveBeenCalledTimes(1);

    rerender(
      <Button
        label="Save Routine"
        variant="destructive"
        size="sm"
        loading
        onPress={onPress}
        testID="btn-save"
      />
    );
    expect(screen.getByTestId("btn-save")).toBeDisabled();
    expect(screen.getByTestId("btn-save")).toHaveAttribute("aria-busy", "true");
    // Label text stays mounted cleanly so width does not collapse during loading
    expect(screen.getByText("Save Routine")).toBeInTheDocument();
  });

  it("handles TextInput variants, error alert semantics, and SearchInput Escape-to-clear", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onClear = vi.fn();

    render(
      <>
        <TextInput
          label="Gold Weight (g)"
          value="87.48"
          variant="currency"
          error="Enter a valid non-negative amount"
          onChangeText={onChange}
          testID="currency-input"
        />
        <SearchInput
          value="Al-Baqarah"
          onChangeText={onChange}
          onClear={onClear}
          testID="search-input"
        />
      </>
    );

    const currency = screen.getByTestId("currency-input");
    expect(currency).toHaveAttribute("inputmode", "decimal");
    expect(currency).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid non-negative amount");

    const search = screen.getByTestId("search-input");
    await user.click(search);
    await user.keyboard("{Escape}");
    expect(onChange).toHaveBeenCalledWith("");
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("supports keyboard navigation in SegmentedControl, multi-select FilterChipRow, and Switch semantics", async () => {
    const user = userEvent.setup();
    const onSegChange = vi.fn();
    const onToggleChip = vi.fn();
    const onSwitchChange = vi.fn();

    render(
      <>
        <SegmentedControl
          value="surah"
          onChange={onSegChange}
          options={[
            { value: "surah", label: "Surah" },
            { value: "juz", label: "Juz" },
            { value: "page", label: "Page" },
          ]}
          testID="quran-seg"
        />
        <FilterChipRow
          chips={[
            { id: "makki", label: "Makki", selected: true },
            { id: "madani", label: "Madani", selected: false },
          ]}
          onToggle={onToggleChip}
        />
        <Switch checked={false} onCheckedChange={onSwitchChange} label="Night Mode" testID="night-switch" />
      </>
    );

    const surahBtn = screen.getByRole("radio", { name: "Surah" });
    surahBtn.focus();
    await user.keyboard("{ArrowRight}");
    expect(onSegChange).toHaveBeenCalledWith("juz");

    await user.click(screen.getByRole("button", { name: "Madani" }));
    expect(onToggleChip).toHaveBeenCalledWith("madani");

    const toggle = screen.getByTestId("night-switch");
    expect(toggle).toHaveAttribute("role", "switch");
    expect(toggle).toHaveAttribute("aria-checked", "false");
    await user.click(toggle);
    expect(onSwitchChange).toHaveBeenCalledWith(true);
  });

  it("renders Badge icons, SkeletonLoader reduced-motion state, EmptyState, ErrorState, NotificationBanner, and TonalContainer", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const onRetry = vi.fn();
    const onDismiss = vi.fn();

    render(
      <TonalContainer tone="primary" testID="tonal-box">
        <Badge label="On Time" tone="success" testID="status-badge" />
        <SkeletonLoader height={24} shape="pill" reduceMotion testID="skeleton-pill" />
        <EmptyState
          title="No notes yet"
          description="Tap any verse while reading to jot a quiet reflection."
          actionLabel="Open Library"
          onAction={onAction}
        />
        <ErrorState
          title="Offline cache paused"
          message="Local storage unavailable in private mode."
          onRetry={onRetry}
        />
        <NotificationBanner
          title="Sync queued"
          message="Changes will upload automatically when back online."
          tone="warning"
          dismissible
          onDismiss={onDismiss}
          testID="sync-banner"
        />
      </TonalContainer>
    );

    expect(screen.getByTestId("status-badge").querySelector("svg")).toBeInTheDocument();
    expect(screen.getByTestId("skeleton-pill")).toHaveAttribute("data-reduced-motion", "true");

    await user.click(screen.getByRole("button", { name: "Open Library" }));
    expect(onAction).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Dismiss notification" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
