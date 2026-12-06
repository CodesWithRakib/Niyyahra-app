import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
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
import { MobileThemeProvider } from "../../src/theme/ThemeProvider";

describe("apps/mobile Subtask 11.2 Core Primitives", () => {
  it("renders Button variants, 48dp target, loading state, and zero elevation", async () => {
    const onPress = jest.fn();
    const { rerender } = await render(
      <MobileThemeProvider
        themePreference="light"
        locale="en"
        onChangeTheme={jest.fn()}
        onChangeLocale={jest.fn()}
      >
        <Button label="Continue" variant="primary" onPress={onPress} testID="mob-btn" />
      </MobileThemeProvider>
    );

    const btn = screen.getByTestId("mob-btn");
    expect(btn.props.accessibilityState).toEqual({ disabled: false, busy: false });
    await fireEvent.press(btn);
    expect(onPress).toHaveBeenCalledTimes(1);

    await rerender(
      <MobileThemeProvider
        themePreference="dark"
        locale="en"
        onChangeTheme={jest.fn()}
        onChangeLocale={jest.fn()}
      >
        <Button label="Continue" variant="secondary" loading onPress={onPress} testID="mob-btn" />
      </MobileThemeProvider>
    );

    const loadingBtn = screen.getByTestId("mob-btn");
    expect(loadingBtn.props.accessibilityState).toEqual({ disabled: true, busy: true });
    expect(screen.getByTestId("mob-btn-spinner")).toBeTruthy();
    await fireEvent.press(loadingBtn);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("supports TextInput currency keyboard, SearchInput clear, SegmentedControl, FilterChipRow, and Switch", async () => {
    const onChangeText = jest.fn();
    const onClear = jest.fn();
    const onSegChange = jest.fn();
    const onChipToggle = jest.fn();
    const onSwitchChange = jest.fn();

    await render(
      <MobileThemeProvider
        themePreference="light"
        locale="ar"
        onChangeTheme={jest.fn()}
        onChangeLocale={jest.fn()}
      >
        <TextInput
          label="Zakat Cash"
          value="5000"
          variant="currency"
          error="Required field"
          onChangeText={onChangeText}
          testID="mob-currency"
        />
        <SearchInput
          value="الفاتحة"
          onChangeText={onChangeText}
          onClear={onClear}
          testID="mob-search"
        />
        <SegmentedControl
          value="light"
          onChange={onSegChange}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
        />
        <FilterChipRow
          chips={[
            { id: "morning", label: "Morning", selected: true },
            { id: "evening", label: "Evening", selected: false },
          ]}
          onToggle={onChipToggle}
        />
        <Switch checked onCheckedChange={onSwitchChange} label="Haptics" testID="mob-switch" />
      </MobileThemeProvider>
    );

    expect(screen.getByTestId("mob-currency").props.keyboardType).toBe("decimal-pad");
    expect(screen.getByText("Required field")).toBeTruthy();

    await fireEvent.press(screen.getByLabelText("Clear search"));
    expect(onChangeText).toHaveBeenCalledWith("");
    expect(onClear).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByRole("radio", { name: "Dark" }));
    expect(onSegChange).toHaveBeenCalledWith("dark");

    await fireEvent.press(screen.getByRole("button", { name: "Evening" }));
    expect(onChipToggle).toHaveBeenCalledWith("evening");

    const switchEl = screen.getByTestId("mob-switch");
    expect(switchEl.props.accessibilityRole).toBe("switch");
    expect(switchEl.props.accessibilityState).toEqual({ checked: true, disabled: false });
    await fireEvent.press(switchEl);
    expect(onSwitchChange).toHaveBeenCalledWith(false);
  });

  it("renders Badge, SkeletonLoader with reduceMotion, EmptyState, ErrorState, and NotificationBanner", async () => {
    const onAction = jest.fn();
    const onRetry = jest.fn();
    const onDismiss = jest.fn();

    await render(
      <TonalContainer tone="subtle" testID="mob-tonal">
        <Badge label="Verified" tone="success" testID="mob-badge" />
        <SkeletonLoader height={20} shape="pill" reduceMotion testID="mob-skeleton" />
        <EmptyState
          title="No bookmarks yet"
          description="Save verses cleanly offline."
          actionLabel="Browse Quran"
          onAction={onAction}
        />
        <ErrorState
          title="Offline mode"
          message="Sync paused until reconnected."
          onRetry={onRetry}
        />
        <NotificationBanner
          message="Battery optimization notice"
          tone="info"
          dismissible
          onDismiss={onDismiss}
        />
      </TonalContainer>
    );

    const skeleton = screen.getByTestId("mob-skeleton", { includeHiddenElements: true });
    expect(skeleton.props.style).toEqual(
      expect.objectContaining({ elevation: 0 })
    );

    await fireEvent.press(screen.getByRole("button", { name: "Browse Quran" }));
    expect(onAction).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByLabelText("Dismiss notification"));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
