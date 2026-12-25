import { redirect } from "next/navigation";
import { parseLocale } from "@/server/i18n/locale";

export const instant = false;

export default async function AdminIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect(`/${parseLocale(locale)}/admin/users`);
}
