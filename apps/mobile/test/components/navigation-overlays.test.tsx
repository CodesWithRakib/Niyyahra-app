import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import {
  BottomTabBar,
  EditorialSidebar,
  EditorialTabs,
  ListRow,
  NavigationRow,
  SettingsGroup,
} from "../../src/components/navigation";
import {
  BottomSheet,
  ConfirmDialog,
  ModalDialog,
  Snackbar,
  Toast,
} from "../../src/components/overlays";
import { MobileThemeProvider } from "../../src/theme/ThemeProvider";

describe("apps/mobile Subtask 11.3 Navigation, Lists & Overlays", () => {
  it("renders 5-tab BottomTabBar, EditorialSidebar, EditorialTabs, SettingsGroup, and RTL NavigationRow chevron", async () => {
    const onSelectTab = jest.fn();
    const onSelectSidebar = jest.fn();
    const onTabChange = jest.fn();
    const onPressNav = jest.fn();

    await render(
      <MobileThemeProvider
        themePreference="light"
        locale="ar"
        onChangeTheme={jest.fn()}
        onChangeLocale={jest.fn()}
      >
        <BottomTabBar activeTab="prayer" onSelectTab={onSelectTab} testID="mob-bottom-bar" />
        <EditorialSidebar
          activeItemId="quran"
          onSelectItem={onSelectSidebar}
          groups={[
            { key: "practice", title: "Practice", items: [{ id: "prayer", label: "Prayer" }] },
            { key: "knowledge", title: "Knowledge", items: [{ id: "quran", label: "Quran" }] },
          ]}
        />
        <EditorialTabs
          value="notes"
          onChange={onTabChange}
          reduceMotion
          tabs={[
            { value: "translation", label: "Translation" },
            { value: "notes", label: "Notes" },
          ]}
        />
        <SettingsGroup title="Account">
          <ListRow title="Local Storage" subtitle="SQLite FTS5" />
          <NavigationRow
            title="Prayer Settings"
            valueText="Hanafi"
            onPress={onPressNav}
            testID="mob-nav-row"
          />
        </SettingsGroup>
      </MobileThemeProvider>
    );

    const tabs = screen.getAllByRole("tab");
    expect(tabs.length).toBeGreaterThanOrEqual(5);
    await fireEvent.press(screen.getByLabelText("Amal"));
    expect(onSelectTab).toHaveBeenCalledWith("amal");

    await fireEvent.press(screen.getByRole("button", { name: "Prayer" }));
    expect(onSelectSidebar).toHaveBeenCalledWith("prayer");

    expect(screen.getByTestId("mob-nav-row-chevron-rtl")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("mob-nav-row"));
    expect(onPressNav).toHaveBeenCalledTimes(1);
  });

  it("handles BottomSheet dismiss, ConfirmDialog confirm/cancel, ModalDialog, and Toast/Snackbar Undo", async () => {
    const onDismissSheet = jest.fn();
    const onDismissModal = jest.fn();
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    const onDismissToast = jest.fn();
    const onUndo = jest.fn();

    const { rerender } = await render(
      <MobileThemeProvider
        themePreference="dark"
        locale="en"
        onChangeTheme={jest.fn()}
        onChangeLocale={jest.fn()}
      >
        <BottomSheet open title="Ayah Options" onDismiss={onDismissSheet} reduceMotion testID="mob-sheet">
          <ListRow title="Copy Citation" onPress={jest.fn()} />
        </BottomSheet>
      </MobileThemeProvider>
    );

    await fireEvent.press(screen.getByTestId("mob-sheet-backdrop"));
    expect(onDismissSheet).toHaveBeenCalledTimes(1);

    await rerender(
      <MobileThemeProvider
        themePreference="dark"
        locale="en"
        onChangeTheme={jest.fn()}
        onChangeLocale={jest.fn()}
      >
        <ModalDialog open title="Quick Info" onDismiss={onDismissModal} testID="mob-modal">
          <ListRow title="Version 0.1.0" />
        </ModalDialog>
      </MobileThemeProvider>
    );

    await fireEvent.press(screen.getByTestId("mob-modal-backdrop"));
    expect(onDismissModal).toHaveBeenCalledTimes(1);

    await rerender(
      <MobileThemeProvider
        themePreference="dark"
        locale="en"
        onChangeTheme={jest.fn()}
        onChangeLocale={jest.fn()}
      >
        <ConfirmDialog
          open
          title="Delete Note?"
          message="This note will be permanently removed."
          confirmLabel="Delete"
          cancelLabel="Cancel"
          onConfirm={onConfirm}
          onCancel={onCancel}
          testID="mob-confirm"
        />
      </MobileThemeProvider>
    );

    await fireEvent.press(screen.getByTestId("mob-confirm-cancel"));
    expect(onCancel).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByTestId("mob-confirm-confirm"));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await rerender(
      <MobileThemeProvider
        themePreference="dark"
        locale="en"
        onChangeTheme={jest.fn()}
        onChangeLocale={jest.fn()}
      >
        <Toast
          open
          message="Note deleted"
          actionLabel="Undo"
          onAction={onUndo}
          durationMs={0}
          onDismiss={onDismissToast}
          testID="mob-toast"
        />
        <Snackbar open={false} message="Hidden" onDismiss={jest.fn()} />
      </MobileThemeProvider>
    );

    await fireEvent.press(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(onDismissToast).toHaveBeenCalledTimes(1);
  });
});
