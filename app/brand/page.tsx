import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createUniqueWaitlistEntry } from "@/lib/waitlist";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/logout-button";

export default async function BrandDashboard() {
  const session = await auth();
  if (!session?.user) redirect("/auth/login");
  if (session.user.role !== "BRAND") redirect("/creator");

  let entry = await prisma.waitlistEntry.findUnique({
    where: { userId: session.user.id },
    include: { referralsFromMe: true },
  });

  if (!entry) {
    await createUniqueWaitlistEntry(session.user.id);
    entry = await prisma.waitlistEntry.findUniqueOrThrow({
      where: { userId: session.user.id },
      include: { referralsFromMe: true },
    });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { profile: true },
  });

  const position = await prisma.waitlistEntry.count({
    where: { createdAt: { lte: entry.createdAt } },
  });

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">Launch Waitlist</h1>
          <p className="text-slate-600">Your brand has been added to the statroom launch queue.</p>
        </div>
        <LogoutButton />
      </div>

      <section className="space-y-4 rounded-lg bg-white p-6 shadow">
        <p>
          <span className="font-semibold">Brand name:</span> {user?.profile?.brandName ?? "Not set"}
        </p>
        <p>
          <span className="font-semibold">Joined at:</span> {entry.createdAt.toLocaleString()}
        </p>
        <p>
          <span className="font-semibold">Waitlist position:</span> #{position}
        </p>
        <p>
          <span className="font-semibold">Referral code:</span> {entry.referralCode}
        </p>
        <p>
          <span className="font-semibold">Referral count:</span> {entry.referralsFromMe.length}
        </p>
      </section>
    </main>
  );
}
