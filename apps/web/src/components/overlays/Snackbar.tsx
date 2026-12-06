"use client";

import type React from "react";
import { Toast, type ToastProps } from "./Toast";

export type SnackbarProps = ToastProps;

export function Snackbar(props: SnackbarProps): React.JSX.Element | null {
  return <Toast {...props} />;
}
