import { setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { MentorPortalView } from "@/features/mentor/components/MentorPortalView";
import { parseLocale } from "@/server/i18n/locale";

export const instant = false;

async function MentorContent({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(parseLocale(locale));
  return <MentorPortalView />;
}

export default function MentorPage(props: { params: Promise<{ locale: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8F7F4] font-mono text-xs uppercase tracking-widest text-[#0F766E]">
          Loading Mentor Portal
        </div>
      }
    >
      <MentorContent {...props} />
    </Suspense>
  );
}
