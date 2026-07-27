import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import PageDetail from "./PageDetail";

export default async function PageDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/login");

  const page = await prisma.page.findFirst({
    where: { id: params.id, userId: session.user.id },
    include: { voiceMessages: { orderBy: { createdAt: "desc" } } },
  });

  if (!page) notFound();

  return <PageDetail page={page} />;
}
