import { render, screen } from "@testing-library/react";
import { Sparkles } from "lucide-react";
import type React from "react";
import { describe, expect, it } from "vitest";

function WebSmokeComponent(): React.JSX.Element {
  return (
    <div data-testid="web-smoke-root">
      <Sparkles size={16} aria-hidden="true" />
      <svg width="24" height="24" data-testid="web-smoke-svg">
        <circle cx="12" cy="12" r="10" />
      </svg>
      <span>NIYYAHRA Web UI Smoke</span>
    </div>
  );
}

describe("apps/web UI component smoke", () => {
  it("renders React 19 components, lucide icons, and SVG elements with jest-dom", () => {
    render(<WebSmokeComponent />);
    expect(screen.getByTestId("web-smoke-root")).toBeInTheDocument();
    expect(screen.getByTestId("web-smoke-svg")).toBeInTheDocument();
    expect(screen.getByText("NIYYAHRA Web UI Smoke")).toBeVisible();
  });
});
