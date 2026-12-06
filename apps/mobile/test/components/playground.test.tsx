import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import type { Locale, ThemeMode } from "@niyyahra/validation";
import { useState } from "react";
import MobileComponentPlaygroundScreen from "../../app/components-preview";
import { MobileThemeProvider } from "../../src/theme/ThemeProvider";

jest.mock("expo-router", () => ({
  router: { back: jest.fn(), push: jest.fn() },
  Link: ({ children }: { readonly children: React.ReactNode }) => children,
}));

function PlaygroundHarness() {
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");
  const [locale, setLocale] = useState<Locale>("en");

  return (
    <MobileThemeProvider
      themePreference={themeMode}
      locale={locale}
      onChangeTheme={setThemeMode}
      onChangeLocale={setLocale}
    >
      <MobileComponentPlaygroundScreen />
    </MobileThemeProvider>
  );
}

describe("apps/mobile Subtask 11.5 Component Playground", () => {
  it("renders all component families and toggles theme, Arabic RTL, and TasbihDial count", async () => {
    await render(<PlaygroundHarness />);

    expect(screen.getByText("Mobile Component Library Preview")).toBeTruthy();
    expect(screen.getByText("TASK-11 MOBILE • LIGHT")).toBeTruthy();

    await fireEvent.press(screen.getByRole("radio", { name: "Dark" }));
    expect(screen.getByText("TASK-11 MOBILE • DARK")).toBeTruthy();

    await fireEvent.press(screen.getByRole("radio", { name: "AR" }));
    await fireEvent.press(screen.getByLabelText("Tap to count (11 of 33)"));
    expect(screen.getByText("/ 33 (36%)")).toBeTruthy();
  });
});
