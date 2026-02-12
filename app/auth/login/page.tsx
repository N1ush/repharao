"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid credentials.");
      setLoading(false);
      return;
    }

    router.push("/post-login");
    router.refresh();
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4">
      <div className="w-full rounded-lg bg-white p-6 shadow">
        <h1 className="text-2xl font-semibold">Log in</h1>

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
              className="w-full rounded border px-3 py-2"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button disabled={loading} className="w-full rounded bg-blue-600 px-4 py-2 font-medium text-white">
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <button
          onClick={() => signIn("google", { callbackUrl: "/creator" })}
          className="mt-3 w-full rounded border border-slate-300 px-4 py-2 text-sm font-medium"
        >
          Continue with Google (Creators)
        </button>

        <p className="mt-4 text-sm">
          Need an account? <Link href="/auth/signup?role=creator" className="underline">Creator signup</Link> or{" "}
          <Link href="/auth/signup?role=brand" className="underline">Brand signup</Link>
        </p>
      </div>
    </main>
  );
}
