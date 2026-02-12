import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { ConnectButtons } from "@/components/connect-buttons";
import { LogoutButton } from "@/components/logout-button";

export default async function CreatorDashboard() {
  const session = await auth();
  if (!session?.user) redirect("/auth/login");
  if (session.user.role !== "CREATOR") redirect("/brand");

  const socialAccounts = await prisma.socialAccount.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">Creator Dashboard</h1>
          <p className="text-slate-600">Manage your connected social accounts.</p>
        </div>
        <LogoutButton />
      </div>

      <section className="mb-8 rounded-lg bg-white p-6 shadow">
        <h2 className="mb-3 text-xl font-semibold">Connect accounts</h2>
        <ConnectButtons />
      </section>

      <section className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-3 text-xl font-semibold">Connected accounts</h2>
        {socialAccounts.length === 0 ? (
          <p className="text-slate-600">No social accounts connected yet.</p>
        ) : (
          <ul className="space-y-2">
            {socialAccounts.map((account) => (
              <li key={account.id} className="flex items-center justify-between rounded border p-3">
                <span className="font-medium">{account.provider}</span>
                <span className="text-sm text-slate-500">
                  {account.expiresAt ? `Token expires ${account.expiresAt.toLocaleString()}` : "No token expiry"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
