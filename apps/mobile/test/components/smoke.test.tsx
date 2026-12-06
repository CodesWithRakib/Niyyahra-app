import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";
import { createNativeTheme } from "@niyyahra/tokens/native";
import { Sparkles } from "lucide-react-native";
import type React from "react";
import { Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

function SmokeComponent(): React.JSX.Element {
  const theme = createNativeTheme("light");
  return (
    <View
      testID="smoke-root"
      style={[
        theme.elevation,
        { backgroundColor: theme.palette.surface.primary, borderRadius: theme.radii.button },
      ]}
    >
      <Sparkles size={16} color={theme.palette.brand.primary} />
      <Svg width={24} height={24} testID="smoke-svg">
        <Circle cx={12} cy={12} r={10} stroke={theme.palette.brand.primary} strokeWidth={2} fill="none" />
      </Svg>
      <Text testID="smoke-label">NIYYAHRA Mobile UI Smoke</Text>
    </View>
  );
}

describe("apps/mobile UI component smoke", () => {
  it("renders React Native views, icons, SVG graphics, and tokens", async () => {
    await render(<SmokeComponent />);
    expect(screen.getByTestId("smoke-root")).toBeTruthy();
    expect(screen.getByTestId("smoke-svg")).toBeTruthy();
    expect(screen.getByText("NIYYAHRA Mobile UI Smoke")).toBeTruthy();
  });
});
