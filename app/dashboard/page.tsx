import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/login");

  const pages = await prisma.page.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { voiceMessages: true } } },
  });

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Meine Seiten</h1>
          <p className="mt-1 text-slate-500">
            Erstelle Seiten, generiere QR-Codes und empfange Sprachnachrichten.
          </p>
        </div>
        <Link
          href="/pages/new"
          className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500"
        >
          + Neue Seite
        </Link>
      </div>

      {pages.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center">
          <p className="text-slate-500">Noch keine Seiten vorhanden.</p>
          <Link
            href="/pages/new"
            className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500"
          >
            Erste Seite erstellen
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {pages.map((page) => (
            <li key={page.id}>
              <Link
                href={`/pages/${page.id}`}
                className="block rounded-xl border border-slate-200 p-5 transition hover:border-blue-400 hover:shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">{page.name}</h2>
                    {page.description && (
                      <p className="mt-1 text-sm text-slate-500">{page.description}</p>
                    )}
                    <p className="mt-2 text-xs text-slate-400">
                      Slug: <span className="font-mono">{page.slug}</span>
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                    {page._count.voiceMessages}{" "}
                    {page._count.voiceMessages === 1 ? "Nachricht" : "Nachrichten"}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
