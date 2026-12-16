import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";

export default function StudentPortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0D1322]" />}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
