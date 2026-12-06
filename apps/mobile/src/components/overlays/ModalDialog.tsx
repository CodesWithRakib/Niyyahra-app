import { X } from "lucide-react-native";
import type React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export interface ModalDialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly onDismiss: () => void;
  readonly dismissLabel?: string | undefined;
  readonly showCloseButton?: boolean | undefined;
  readonly closeOnBackdrop?: boolean | undefined;
  readonly children: React.ReactNode;
  readonly testID?: string | undefined;
}

export function ModalDialog({
  open,
  title,
  onDismiss,
  dismissLabel = "Close dialog",
  showCloseButton = true,
  closeOnBackdrop = true,
  children,
  testID,
}: ModalDialogProps): React.JSX.Element {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const isRtl = direction === "rtl";

  return (
    <Modal
      visible={open}
      transparent
      animationType="none"
      onRequestClose={onDismiss}
      accessibilityViewIsModal
    >
      <Pressable
        onPress={() => {
          if (closeOnBackdrop) {
            onDismiss();
          }
        }}
        testID={testID ? `${testID}-backdrop` : undefined}
        style={[styles.backdrop, { backgroundColor: theme.palette.bg.scrim }]}
      >
        <Pressable
          onPress={() => undefined}
          accessibilityViewIsModal
          testID={testID}
          style={[
            styles.surface,
            theme.elevation,
            {
              backgroundColor: theme.palette.surface.elevated,
              borderRadius: theme.radii.sheet,
            },
          ]}
        >
          <View style={[styles.header, isRtl ? styles.rowReverse : styles.rowNormal]}>
            <Text
              accessibilityRole="header"
              style={[
                styles.title,
                {
                  color: theme.palette.text.primary,
                  fontFamily: uiFont("semibold"),
                  textAlign: isRtl ? "right" : "left",
                },
              ]}
            >
              {title}
            </Text>
            {showCloseButton ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={dismissLabel}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                onPress={onDismiss}
                style={[
                  styles.closeBtn,
                  theme.elevation,
                  { backgroundColor: theme.palette.surface.subtle },
                ]}
              >
                <X size={18} color={theme.palette.text.primary} />
              </Pressable>
            ) : null}
          </View>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  surface: {
    width: "100%",
    maxWidth: 480,
    padding: 24,
    gap: 16,
    borderWidth: 0,
  },
  header: {
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  rowNormal: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  title: {
    flex: 1,
    fontSize: 18,
    lineHeight: 26,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0,
  },
});
