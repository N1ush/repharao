"use client";

import { useState } from "react";
import Link from "next/link";
import type { Page, VoiceMessage } from "@prisma/client";

type PageWithMessages = Page & { voiceMessages: VoiceMessage[] };

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function PageDetail({ page }: { page: PageWithMessages }) {
  const [messages, setMessages] = useState(page.voiceMessages);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [copyText, setCopyText] = useState("Link kopieren");
  const [origin, setOrigin] = useState("");

  // set origin client-side to avoid hydration mismatch
  if (typeof window !== "undefined" && !origin) {
    setOrigin(window.location.origin);
  }

  const recordUrl = origin ? `${origin}/record/${page.slug}` : `/record/${page.slug}`;

  async function handleCopyLink() {
    await navigator.clipboard.writeText(recordUrl);
    setCopyText("Kopiert!");
    setTimeout(() => setCopyText("Link kopieren"), 2000);
  }

  async function handleDelete(id: string) {
    if (!confirm("Sprachnachricht wirklich löschen?")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/voice-messages/${id}`, { method: "DELETE" });
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== id));
      }
    } finally {
      setDeleting(null);
    }
  }

  async function handleDeletePage() {
    if (!confirm(`Seite "${page.name}" und alle Nachrichten wirklich löschen?`)) return;
    const res = await fetch(`/api/pages/${page.id}`, { method: "DELETE" });
    if (res.ok) window.location.href = "/dashboard";
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      {/* Header */}
      <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
        <Link href="/dashboard" className="hover:underline">
          Dashboard
        </Link>
        <span>/</span>
        <span className="text-slate-800">{page.name}</span>
      </div>

      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{page.name}</h1>
          {page.description && (
            <p className="mt-1 text-slate-500">{page.description}</p>
          )}
        </div>
        <button
          onClick={handleDeletePage}
          className="shrink-0 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
        >
          Seite löschen
        </button>
      </div>

      {/* QR + Actions */}
      <div className="mb-8 rounded-xl border border-slate-200 p-6">
        <h2 className="mb-4 text-lg font-semibold">QR-Code & Link</h2>
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          {/* QR Code */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/pages/${page.id}/qr`}
            alt="QR Code"
            className="h-40 w-40 rounded-lg border border-slate-200"
          />
          <div className="flex-1 space-y-3">
            <div>
              <p className="mb-1 text-sm text-slate-500">Aufnahme-URL</p>
              <code className="block rounded bg-slate-100 px-3 py-2 text-sm break-all">
                {recordUrl}
              </code>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleCopyLink}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
              >
                {copyText}
              </button>
              <a
                href={`/api/pages/${page.id}/qr`}
                download={`qr-${page.slug}.png`}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
              >
                QR-Code herunterladen
              </a>
              <a
                href={recordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-500"
              >
                Aufnahme-Seite öffnen
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Voice Messages */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">
          Sprachnachrichten ({messages.length})
        </h2>
        {messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
            Noch keine Sprachnachrichten. Scanne den QR-Code, um eine aufzunehmen.
          </div>
        ) : (
          <ul className="space-y-3">
            {messages.map((msg) => (
              <li
                key={msg.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex items-center gap-4">
                  <audio
                    src={`/api/voice-messages/${msg.id}/audio`}
                    controls
                    className="flex-1"
                    style={{ minWidth: 0 }}
                  />
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-medium text-slate-700">
                      {formatDuration(msg.duration)}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatDate(msg.createdAt)}
                    </p>
                    <button
                      onClick={() => handleDelete(msg.id)}
                      disabled={deleting === msg.id}
                      className="mt-1 text-xs text-red-500 hover:underline disabled:opacity-50"
                    >
                      {deleting === msg.id ? "..." : "Löschen"}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
