import { setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { CompanyPortalView } from "@/features/company/components/CompanyPortalView";
import { parseLocale } from "@/server/i18n/locale";

export const instant = false;

async function CompanyContent({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(parseLocale(locale));
  return <CompanyPortalView />;
}

export default function CompanyPage(props: { params: Promise<{ locale: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8F7F4] font-mono text-xs uppercase tracking-widest text-[#0F766E]">
          Loading Company Portal
        </div>
      }
    >
      <CompanyContent {...props} />
    </Suspense>
  );
}
