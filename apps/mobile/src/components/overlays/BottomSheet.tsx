import { X } from "lucide-react-native";
import type React from "react";
import { useContext, useEffect, useRef } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export interface BottomSheetProps {
  readonly open: boolean;
  readonly title: string;
  readonly onDismiss: () => void;
  readonly dismissLabel?: string | undefined;
  readonly reduceMotion?: boolean | undefined;
  readonly children: React.ReactNode;
  readonly testID?: string | undefined;
}

export function BottomSheet({
  open,
  title,
  onDismiss,
  dismissLabel = "Dismiss sheet",
  reduceMotion: reduceMotionOverride,
  children,
  testID,
}: BottomSheetProps): React.JSX.Element {
  const { theme, direction, reduceMotion, uiFont } = useMobileOptionalTheme();
  const insets = useContext(SafeAreaInsetsContext);
  const bottomInset = insets?.bottom ?? 0;
  const isReduced = reduceMotionOverride ?? reduceMotion;
  const isRtl = direction === "rtl";

  const translateY = useRef(new Animated.Value(0)).current;
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    if (!open) {
      return;
    }
    if (isReduced) {
      translateY.setValue(0);
      return;
    }
    translateY.setValue(48);
    Animated.timing(translateY, {
      toValue: 0,
      duration: theme.motion.duration["normal"] ?? 240,
      useNativeDriver: true,
    }).start();
  }, [isReduced, open, theme.motion.duration, translateY]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_evt, gesture) => {
        if (gesture.dy > 0) {
          translateY.setValue(gesture.dy);
        }
      },
      onPanResponderRelease: (_evt, gesture) => {
        if (gesture.dy > 60) {
          onDismissRef.current();
          return;
        }
        Animated.timing(translateY, {
          toValue: 0,
          duration: 140,
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

  return (
    <Modal
      visible={open}
      transparent
      animationType="none"
      onRequestClose={onDismiss}
      accessibilityViewIsModal
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.root}
      >
        <Pressable
          accessibilityLabel={dismissLabel}
          onPress={onDismiss}
          testID={testID ? `${testID}-backdrop` : undefined}
          style={[styles.backdrop, { backgroundColor: theme.palette.bg.scrim }]}
        >
          <Pressable
            onPress={() => undefined}
            accessibilityViewIsModal
            testID={testID}
            style={styles.sheetOuter}
          >
            <Animated.View
              style={[
                styles.sheetSurface,
                theme.elevation,
                {
                  backgroundColor: theme.palette.surface.elevated,
                  borderTopLeftRadius: theme.radii.sheet,
                  borderTopRightRadius: theme.radii.sheet,
                  paddingBottom: Math.max(24, bottomInset + 16),
                  transform: [{ translateY }],
                },
              ]}
            >
              <View {...panResponder.panHandlers} style={styles.handleHitZone}>
                <View style={[styles.handle, { backgroundColor: theme.palette.icon.muted }]} />
              </View>
              <View style={[styles.header, isRtl ? styles.rowReverse : styles.rowNormal]}>
                <Text
                  accessibilityRole="header"
                  style={[
                    styles.title,
                    { color: theme.palette.text.primary, fontFamily: uiFont("semibold") },
                  ]}
                >
                  {title}
                </Text>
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
              </View>
              {children}
            </Animated.View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheetOuter: {
    width: "100%",
  },
  sheetSurface: {
    width: "100%",
    paddingHorizontal: 24,
    paddingTop: 8,
    gap: 16,
    borderWidth: 0,
  },
  handleHitZone: {
    paddingVertical: 8,
    alignItems: "center",
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 9999,
    opacity: 0.4,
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
