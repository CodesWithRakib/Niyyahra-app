import type React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";
import { Button } from "../primitives/Button";
import { ModalDialog } from "./ModalDialog";

export interface ConfirmDialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly message: string;
  readonly confirmLabel: string;
  readonly cancelLabel?: string | undefined;
  readonly destructive?: boolean | undefined;
  readonly loading?: boolean | undefined;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
  readonly testID?: string | undefined;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive = true,
  loading = false,
  onConfirm,
  onCancel,
  testID,
}: ConfirmDialogProps): React.JSX.Element {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const isRtl = direction === "rtl";

  return (
    <ModalDialog
      open={open}
      title={title}
      onDismiss={onCancel}
      showCloseButton={false}
      testID={testID}
    >
      <Text
        style={[
          styles.message,
          {
            color: theme.palette.text.secondary,
            fontFamily: uiFont("regular"),
            textAlign: isRtl ? "right" : "left",
          },
        ]}
      >
        {message}
      </Text>
      <View style={[styles.actions, isRtl ? styles.rowReverse : styles.rowNormal]}>
        <Button
          label={cancelLabel}
          variant="secondary"
          disabled={loading}
          onPress={onCancel}
          testID={testID ? `${testID}-cancel` : undefined}
        />
        <Button
          label={confirmLabel}
          variant={destructive ? "destructive" : "primary"}
          loading={loading}
          onPress={onConfirm}
          testID={testID ? `${testID}-confirm` : undefined}
        />
      </View>
    </ModalDialog>
  );
}

const styles = StyleSheet.create({
  message: {
    fontSize: 15,
    lineHeight: 22,
  },
  actions: {
    flexWrap: "wrap",
    justifyContent: "flex-end",
    gap: 12,
    paddingTop: 4,
  },
  rowNormal: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
});
