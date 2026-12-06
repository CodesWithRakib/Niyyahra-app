import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import WebComponentPlaygroundPage from "../../src/app/components-preview/page";
import { AppFoundationProvider } from "../../src/context/AppFoundationContext";

describe("apps/web Subtask 11.5 Component Playground", () => {
  it("renders all component families and switches theme, RTL Arabic direction, and Tasbih count", async () => {
    const user = userEvent.setup();

    render(
      <AppFoundationProvider>
        <WebComponentPlaygroundPage />
      </AppFoundationProvider>
    );

    expect(screen.getByText("Shared Component Library Preview")).toBeInTheDocument();
    expect(screen.getByTestId("pg-primitives")).toBeInTheDocument();
    expect(screen.getByTestId("pg-navigation")).toBeInTheDocument();

    // Switch theme to Dark
    await user.click(screen.getByRole("radio", { name: "Dark" }));
    expect(document.documentElement.dataset.theme).toBe("dark");

    // Switch locale to Arabic RTL
    await user.click(screen.getByRole("radio", { name: "AR (RTL)" }));
    expect(document.documentElement.dir).toBe("rtl");
    expect(document.documentElement.lang).toBe("ar");

    // Interactive Tasbih counter inside playground
    const tapBtn = screen.getByRole("button", { name: /Tap to count \(11 of 33\)/i });
    await user.click(tapBtn);
    expect(screen.getByText("/ 33 (36%)")).toBeInTheDocument();
  });
});
