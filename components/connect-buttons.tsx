"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

const extraProviders = ["instagram", "tiktok", "youtube", "linkedin"] as const;

export function ConnectButtons() {
  const [message, setMessage] = useState<string | null>(null);

  async function connectPlaceholder(provider: string) {
    const result = await fetch(`/api/social/connect/${provider}`, { method: "POST" });
    const body = await result.json();
    setMessage(body.message || body.error || "Unknown response");
  }

  return (
    <div className="space-y-3">
      <button
        onClick={() => signIn("google", { callbackUrl: "/creator" })}
        className="w-full rounded bg-blue-600 px-4 py-2 text-white"
      >
        Connect Google
      </button>

      <div className="grid gap-2 sm:grid-cols-2">
        {extraProviders.map((provider) => (
          <button
            key={provider}
            onClick={() => connectPlaceholder(provider)}
            className="rounded border px-4 py-2 text-sm capitalize"
          >
            Connect {provider}
          </button>
        ))}
      </div>
      {message && <p className="text-sm text-slate-600">{message}</p>}
    </div>
  );
}
