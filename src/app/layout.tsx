import type { ReactNode } from "react";
import "./globals.css";

/**
 * Root passthrough layout: the localized [locale]/layout.tsx owns <html> lang & dir (LTR/RTL).
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
