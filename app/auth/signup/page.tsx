"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";

export default function SignupPage() {
  const router = useRouter();
  const params = useSearchParams();
  const role = useMemo(() => (params.get("role") === "brand" ? "brand" : "creator"), [params]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [brandName, setBrandName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, role, displayName, brandName }),
    });

    const body = await response.json();
    if (!response.ok) {
      setError(body.error ?? "Failed to create account.");
      setLoading(false);
      return;
    }

    const loginResult = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (loginResult?.error) {
      setError("Account created, but auto-login failed. Please login manually.");
      setLoading(false);
      return;
    }

    router.push(role === "brand" ? "/brand" : "/creator");
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4">
      <div className="w-full rounded-lg bg-white p-6 shadow">
        <h1 className="text-2xl font-semibold">Create your {role} account</h1>
        <p className="mt-1 text-sm text-slate-600">Role is preselected from your onboarding choice.</p>

        <form className="mt-5 space-y-4" onSubmit={onSubmit}>
          <div>
            <label className="mb-1 block text-sm">Email</label>
            <input
              type="email"
              className="w-full rounded border px-3 py-2"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm">Password</label>
            <input
              type="password"
              minLength={8}
              className="w-full rounded border px-3 py-2"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm">Role</label>
            <input
              value={role.toUpperCase()}
              readOnly
              className="w-full cursor-not-allowed rounded border bg-slate-100 px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm">Display name (optional)</label>
            <input
              className="w-full rounded border px-3 py-2"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>
          {role === "brand" && (
            <div>
              <label className="mb-1 block text-sm">Brand name (optional)</label>
              <input
                className="w-full rounded border px-3 py-2"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
              />
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button disabled={loading} className="w-full rounded bg-blue-600 px-4 py-2 font-medium text-white">
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>

        {role === "creator" && (
          <button
            onClick={() => signIn("google", { callbackUrl: "/creator" })}
            className="mt-3 w-full rounded border border-slate-300 px-4 py-2 text-sm font-medium"
          >
            Continue with Google
          </button>
        )}

        <p className="mt-4 text-sm">
          Already have an account? <Link href="/auth/login" className="underline">Log in</Link>
        </p>
      </div>
    </main>
  );
}
