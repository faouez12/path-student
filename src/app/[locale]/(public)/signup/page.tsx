import { setRequestLocale } from "next-intl/server";
import { RoadmapSidebarShell } from "@/components/layout/RoadmapSidebarShell";
import { AuthForm } from "@/features/auth/components/AuthForm";
import { getAuthCopy } from "@/features/auth/copy";
import { getRoadmapShellCopy } from "@/features/roadmaps/copy";
import { parseLocale } from "@/server/i18n/locale";

type SignupPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function SignupPage({ params }: SignupPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const [sidebarCopy, authCopy] = await Promise.all([
    getRoadmapShellCopy(),
    getAuthCopy(),
  ]);

  return (
    <RoadmapSidebarShell copy={sidebarCopy}>
      <AuthForm mode="signup" locale={locale} copy={authCopy} />
    </RoadmapSidebarShell>
  );
}
