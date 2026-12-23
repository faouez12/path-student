import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { VirtualRoomClient } from "@/features/rooms/components/VirtualRoomClient";
import { parseLocale } from "@/server/i18n/locale";

type VirtualRoomPageProps = {
  params: Promise<{ locale: string; roomId: string }>;
};

async function VirtualRoomLoader({ params }: VirtualRoomPageProps) {
  const { locale: rawLocale, roomId } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  return <VirtualRoomClient roomId={roomId} />;
}

export default function VirtualRoomPage({ params }: VirtualRoomPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen w-screen items-center justify-center bg-[#E8E6DF] text-sm font-bold uppercase tracking-widest text-[#111315]">
          Loading 3D Meeting Room...
        </div>
      }
    >
      <VirtualRoomLoader params={params} />
    </Suspense>
  );
}
