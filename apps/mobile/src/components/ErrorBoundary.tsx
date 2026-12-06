import { createNativeTheme } from "@niyyahra/tokens/native";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface ErrorBoundaryProps {
  readonly children: React.ReactNode;
  readonly onReset?: () => void;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
  readonly errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: "",
  };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error instanceof Error ? error.message : "Unexpected runtime failure.",
    };
  }

  private readonly handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: "" });
    this.props.onReset?.();
  };

  override render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const theme = createNativeTheme("light");
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: theme.palette.bg.canvas, paddingHorizontal: theme.spacing["6"] ?? 24 },
        ]}
      >
        <View
          style={[
            styles.surface,
            theme.elevation,
            {
              backgroundColor: theme.palette.surface.primary,
              borderRadius: theme.radii.editorialSurface,
              padding: theme.spacing["6"] ?? 24,
            },
          ]}
        >
          <Text style={[styles.title, { color: theme.palette.text.primary }]}>
            Unable to restore view
          </Text>
          <Text style={[styles.message, { color: theme.palette.text.secondary }]}>
            {this.state.errorMessage}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={this.handleReset}
            style={[
              styles.retryPill,
              theme.elevation,
              {
                backgroundColor: theme.palette.brand.primary,
                borderRadius: theme.radii.button,
              },
            ]}
          >
            <Text style={[styles.retryLabel, { color: theme.palette.brand.onPrimary }]}>
              Retry
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  surface: {
    width: "100%",
    maxWidth: 420,
    gap: 12,
    borderWidth: 0,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
  },
  retryPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 20,
    paddingVertical: 12,
    minHeight: 44,
    justifyContent: "center",
    borderWidth: 0,
  },
  retryLabel: {
    fontSize: 15,
    fontWeight: "600",
  },
});
