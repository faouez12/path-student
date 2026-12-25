import { setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AdminUsersView } from "@/features/admin/components/AdminUsersView";
import { parseLocale } from "@/server/i18n/locale";

export const instant = false;

type AdminUsersPageProps = {
  params: Promise<{ locale: string }>;
};

async function AdminUsersContent({ params }: AdminUsersPageProps) {
  const { locale: rawLocale } = await params;
  setRequestLocale(parseLocale(rawLocale));
  return <AdminUsersView />;
}

export default function AdminUsersPage(props: AdminUsersPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8F7F4] font-mono text-xs uppercase tracking-widest text-[#0F766E]">
          Loading Admin
        </div>
      }
    >
      <AdminUsersContent {...props} />
    </Suspense>
  );
}
