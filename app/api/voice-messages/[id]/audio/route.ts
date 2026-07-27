import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { readAudioFile } from "@/lib/storage";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const vm = await prisma.voiceMessage.findUnique({ where: { id: params.id } });
  if (!vm) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const buffer = await readAudioFile(vm.fileName);
    return new NextResponse(buffer as unknown as BodyInit, {
      headers: {
        "Content-Type": vm.mimeType,
        "Content-Length": buffer.length.toString(),
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}
