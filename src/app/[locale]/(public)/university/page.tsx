import { setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { UniversityPortalView } from "@/features/university/components/UniversityPortalView";
import { parseLocale } from "@/server/i18n/locale";

export const instant = false;

async function UniversityContent({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(parseLocale(locale));
  return <UniversityPortalView />;
}

export default function UniversityPage(props: { params: Promise<{ locale: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8F7F4] font-mono text-xs uppercase tracking-widest text-[#0F766E]">
          Loading University Portal
        </div>
      }
    >
      <UniversityContent {...props} />
    </Suspense>
  );
}
