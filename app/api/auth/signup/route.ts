import { prisma } from "@/lib/prisma";
import { createUniqueWaitlistEntry } from "@/lib/waitlist";
import { Role } from "@prisma/client";
import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["creator", "brand"]),
  displayName: z.string().optional(),
  brandName: z.string().optional(),
});

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = signupSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid signup payload" }, { status: 400 });
  }

  const role = parsed.data.role === "brand" ? Role.BRAND : Role.CREATOR;

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await hash(parsed.data.password, 12);

  const createdUser = await prisma.user.create({
    data: {
      email: parsed.data.email,
      passwordHash,
      role,
      profile: {
        create: {
          displayName: parsed.data.displayName,
          brandName: role === Role.BRAND ? parsed.data.brandName : null,
        },
      },
    },
  });

  if (role === Role.BRAND) {
    await createUniqueWaitlistEntry(createdUser.id);
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
