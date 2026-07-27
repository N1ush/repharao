import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { deleteAudioFile } from "@/lib/storage";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const vm = await prisma.voiceMessage.findFirst({
    where: { id: params.id },
    include: { page: true },
  });

  if (!vm || vm.page.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await deleteAudioFile(vm.fileName);
  await prisma.voiceMessage.delete({ where: { id: params.id } });

  return new NextResponse(null, { status: 204 });
}
