import "@fontsource/manrope/400.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/noto-sans-bengali/400.css";
import "@fontsource/noto-sans-bengali/600.css";
import "@fontsource/noto-sans-bengali/700.css";
import "@fontsource/noto-naskh-arabic/400.css";
import "@fontsource/noto-naskh-arabic/600.css";
import "@fontsource/noto-naskh-arabic/700.css";
import "@fontsource/amiri/400.css";
import "@fontsource/amiri/700.css";
import type { Metadata } from "next";
import type React from "react";
import { AppFoundationProvider } from "../context/AppFoundationContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "NIYYAHRA — Platform Foundation",
  description: "Your faith. Your journey.",
};

export default function RootLayout({
  children,
}: {
  readonly children: React.ReactNode;
}): React.JSX.Element {
  return (
    <html lang="en" dir="ltr" data-theme="light" suppressHydrationWarning>
      <body>
        <AppFoundationProvider>{children}</AppFoundationProvider>
      </body>
    </html>
  );
}
