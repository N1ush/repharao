import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import VoiceRecorder from "@/components/VoiceRecorder";

export default async function RecordPage({
  params,
}: {
  params: { slug: string };
}) {
  const page = await prisma.page.findUnique({
    where: { slug: params.slug },
  });

  if (!page) notFound();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900">{page.name}</h1>
          {page.description && (
            <p className="mt-2 text-slate-500">{page.description}</p>
          )}
          <p className="mt-4 text-sm text-slate-400">
            Hinterlasse eine Sprachnachricht (max. 2 Minuten)
          </p>
        </div>
        <VoiceRecorder pageSlug={page.slug} />
      </div>
    </main>
  );
}
