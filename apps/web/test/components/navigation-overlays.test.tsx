import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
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

function DialogTestHarness({ onConfirm }: { readonly onConfirm: () => void }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div>
      <button type="button" data-testid="open-modal-btn" onClick={() => { setModalOpen(true); }}>
        Open Modal
      </button>
      <button type="button" data-testid="open-confirm-btn" onClick={() => { setConfirmOpen(true); }}>
        Open Confirm
      </button>
      <ModalDialog
        open={modalOpen}
        title="Reader Settings"
        onDismiss={() => {
          setModalOpen(false);
        }}
        testID="modal-dialog"
      >
        <button type="button" data-testid="modal-first-action">
          Option A
        </button>
        <button type="button" data-testid="modal-last-action">
          Option B
        </button>
      </ModalDialog>
      <ConfirmDialog
        open={confirmOpen}
        title="Reset Tasbih?"
        message="Reset current count of 47 back to 0?"
        confirmLabel="Reset"
        cancelLabel="Cancel"
        onConfirm={onConfirm}
        onCancel={() => {
          setConfirmOpen(false);
        }}
        testID="confirm-dialog"
      />
    </div>
  );
}

describe("apps/web Subtask 11.3 Navigation, Lists & Overlays", () => {
  it("renders 5-tab BottomTabBar, EditorialSidebar groups, EditorialTabs, and RTL chevron flipping", async () => {
    const user = userEvent.setup();
    const onSelectTab = vi.fn();
    const onSelectSidebar = vi.fn();
    const onTabChange = vi.fn();
    const onRowPress = vi.fn();

    render(
      <>
        <BottomTabBar activeTab="quran" onSelectTab={onSelectTab} testID="web-bottom-tabs" />
        <EditorialSidebar
          activeItemId="quran"
          onSelectItem={onSelectSidebar}
          groups={[
            { key: "practice", title: "Practice", items: [{ id: "prayer", label: "Prayer" }] },
            { key: "knowledge", title: "Knowledge", items: [{ id: "quran", label: "Quran" }] },
            { key: "growth", title: "Growth", items: [{ id: "khatam", label: "Khatam" }] },
            { key: "account", title: "Account", items: [{ id: "profile", label: "Profile" }] },
          ]}
          testID="web-sidebar"
        />
        <EditorialTabs
          value="tafsir"
          onChange={onTabChange}
          reduceMotion
          tabs={[
            { value: "translation", label: "Translation" },
            { value: "tafsir", label: "Tafsir" },
          ]}
        />
        <SettingsGroup title="Preferences">
          <ListRow title="Static Row" subtitle="Version 1.0" />
          <NavigationRow
            title="Language"
            valueText="Arabic"
            direction="rtl"
            onPress={onRowPress}
            testID="nav-row-rtl"
          />
        </SettingsGroup>
      </>
    );

    const tabs = screen.getByTestId("web-bottom-tabs").querySelectorAll("button");
    expect(tabs).toHaveLength(5);
    await user.click(screen.getByRole("button", { name: "Amal" }));
    expect(onSelectTab).toHaveBeenCalledWith("amal");

    await user.click(screen.getByRole("button", { name: "Khatam" }));
    expect(onSelectSidebar).toHaveBeenCalledWith("khatam");

    expect(screen.getByTestId("nav-row-rtl-chevron-rtl")).toBeInTheDocument();
    await user.click(screen.getByTestId("nav-row-rtl"));
    expect(onRowPress).toHaveBeenCalledTimes(1);
  });

  it("enforces ModalDialog focus trap, Escape dismiss, focus restoration, and ConfirmDialog Cancel initial focus", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<DialogTestHarness onConfirm={onConfirm} />);

    const triggerBtn = screen.getByTestId("open-modal-btn");
    await user.click(triggerBtn);

    expect(screen.getByTestId("modal-dialog")).toBeInTheDocument();
    const closeBtn = screen.getByRole("button", { name: "Close dialog" });
    expect(closeBtn).toHaveFocus();

    // Shift+Tab from first focusable wraps to last button inside dialog
    await user.tab({ shift: true });
    expect(screen.getByTestId("modal-last-action")).toHaveFocus();

    // Tab from last focusable wraps cleanly back to first focusable inside dialog
    await user.tab();
    expect(closeBtn).toHaveFocus();

    // Escape closes and restores focus to trigger button
    await user.keyboard("{Escape}");
    expect(screen.queryByTestId("modal-dialog")).not.toBeInTheDocument();
    expect(triggerBtn).toHaveFocus();

    // ConfirmDialog places initial focus safely on Cancel rather than destructive Reset
    const confirmTrigger = screen.getByTestId("open-confirm-btn");
    await user.click(confirmTrigger);
    expect(screen.getByTestId("confirm-dialog-cancel")).toHaveFocus();
    await user.click(screen.getByTestId("confirm-dialog-confirm"));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("supports BottomSheet dismiss and Toast/Snackbar auto-dismiss timer + pause on focus + Undo", () => {
    vi.useFakeTimers();
    const onDismissSheet = vi.fn();
    const onDismissToast = vi.fn();
    const onUndo = vi.fn();

    render(
      <>
        <BottomSheet open title="Typography" onDismiss={onDismissSheet} testID="web-sheet">
          <p>Sheet content</p>
        </BottomSheet>
        <Toast
          open
          message="Note moved to archive"
          actionLabel="Undo"
          onAction={onUndo}
          durationMs={5000}
          onDismiss={onDismissToast}
          testID="web-toast"
        />
        <Snackbar open={false} message="Hidden" onDismiss={vi.fn()} />
      </>
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onDismissSheet).toHaveBeenCalledTimes(1);

    const undoBtn = screen.getByRole("button", { name: "Undo" });
    fireEvent.focus(undoBtn);
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    // Paused while focused -> does not vanish under keyboard user
    expect(onDismissToast).not.toHaveBeenCalled();

    fireEvent.blur(undoBtn);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onDismissToast).toHaveBeenCalledTimes(1);

    fireEvent.click(undoBtn);
    expect(onUndo).toHaveBeenCalledTimes(1);

    vi.useRealTimers();
  });
});
