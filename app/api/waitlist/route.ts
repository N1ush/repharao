import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createUniqueWaitlistEntry } from "@/lib/waitlist";
import { Role } from "@prisma/client";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== Role.BRAND) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const entry = await prisma.waitlistEntry.findUnique({
    where: { userId: session.user.id },
    include: { referralsFromMe: true, user: { include: { profile: true } } },
  });

  if (!entry) {
    return NextResponse.json({ error: "Waitlist entry not found" }, { status: 404 });
  }

  const position = await prisma.waitlistEntry.count({
    where: { createdAt: { lte: entry.createdAt } },
  });

  return NextResponse.json({
    brandName: entry.user.profile?.brandName,
    joinedAt: entry.createdAt,
    position,
    referralCode: entry.referralCode,
    referralCount: entry.referralsFromMe.length,
  });
}

export async function POST() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== Role.BRAND) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const existing = await prisma.waitlistEntry.findUnique({ where: { userId: session.user.id } });
  if (existing) {
    return NextResponse.json({ ok: true, referralCode: existing.referralCode });
  }

  const entry = await createUniqueWaitlistEntry(session.user.id);

  return NextResponse.json({ ok: true, referralCode: entry.referralCode }, { status: 201 });
}
