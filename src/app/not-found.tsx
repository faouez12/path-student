import Link from "next/link";

export default function RootNotFound() {
  return (
    <html lang="fr">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] p-6 text-center text-[#0F172A]">
        <h1 className="text-2xl font-bold">Page introuvable</h1>
        <p className="mt-2 text-sm text-[#475569]">
          Revenez à l&apos;accueil pour explorer les parcours métiers.
        </p>
        <Link
          href="/fr"
          className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-[#0F766E] px-5 text-sm font-semibold text-white"
        >
          Retour à l&apos;accueil
        </Link>
      </body>
    </html>
  );
}
