import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { saveAudioFile, getMimeTypeExtension } from "@/lib/storage";

const MAX_DURATION_SEC = 120;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB safeguard

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const pageSlug = formData.get("pageSlug") as string | null;
  const audio = formData.get("audio") as File | null;
  const durationRaw = formData.get("duration") as string | null;

  if (!pageSlug || !audio) {
    return NextResponse.json({ error: "pageSlug and audio are required" }, { status: 400 });
  }

  const duration = Math.min(Math.round(Number(durationRaw) || 0), MAX_DURATION_SEC);

  if (audio.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "File too large" }, { status: 413 });
  }

  const page = await prisma.page.findUnique({ where: { slug: pageSlug } });
  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  const buffer = Buffer.from(await audio.arrayBuffer());
  const mimeType = audio.type || "audio/webm";
  const ext = getMimeTypeExtension(mimeType);

  const record = await prisma.voiceMessage.create({
    data: {
      pageId: page.id,
      fileName: "temp",
      mimeType,
      duration,
      fileSize: audio.size,
      expiresAt: new Date(Date.now() + 5 * 365.25 * 24 * 60 * 60 * 1000),
    },
  });

  const fileName = await saveAudioFile(record.id, buffer, ext);

  const updated = await prisma.voiceMessage.update({
    where: { id: record.id },
    data: { fileName },
  });

  return NextResponse.json(updated, { status: 201 });
}
