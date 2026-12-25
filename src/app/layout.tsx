import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#111315",
};

export const metadata: Metadata = {
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Skill Bridge",
  },
};

/**
 * Root passthrough layout: the localized [locale]/layout.tsx owns <html> lang & dir (LTR/RTL).
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
