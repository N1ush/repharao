"use client";

import { useState, useRef, useEffect } from "react";

const MAX_SECONDS = 120;

type State = "idle" | "recording" | "preview" | "uploading" | "done" | "error";

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function VoiceRecorder({ pageSlug }: { pageSlug: string }) {
  const [state, setState] = useState<State>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, [audioUrl]);

  async function startRecording() {
    setErrorMsg("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/ogg";

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        setState("preview");
        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start(250);
      setState("recording");
      setElapsed(0);

      timerRef.current = setInterval(() => {
        setElapsed((prev) => {
          const next = prev + 1;
          if (next >= MAX_SECONDS) {
            stopRecording();
          }
          return next;
        });
      }, 1000);
    } catch (err) {
      console.error(err);
      setErrorMsg("Mikrofon konnte nicht aktiviert werden. Bitte erlaube den Zugriff.");
      setState("error");
    }
  }

  function stopRecording() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current?.state !== "inactive") {
      mediaRecorderRef.current?.stop();
    }
  }

  function discard() {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(null);
    setAudioUrl(null);
    setElapsed(0);
    setState("idle");
  }

  async function upload() {
    if (!audioBlob) return;
    setState("uploading");

    const formData = new FormData();
    formData.append("pageSlug", pageSlug);
    formData.append("audio", audioBlob, "recording.webm");
    formData.append("duration", String(elapsed));

    try {
      const res = await fetch("/api/voice-messages", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const data = await res.json();
        setErrorMsg(data.error ?? "Upload fehlgeschlagen");
        setState("error");
        return;
      }
      setState("done");
    } catch {
      setErrorMsg("Upload fehlgeschlagen. Bitte versuche es erneut.");
      setState("error");
    }
  }

  const remaining = MAX_SECONDS - elapsed;
  const progress = (elapsed / MAX_SECONDS) * 100;

  if (state === "done") {
    return (
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-slate-800">Nachricht gesendet!</h2>
        <p className="mt-2 text-slate-500">Deine Sprachnachricht wurde erfolgreich gespeichert.</p>
        <button
          onClick={discard}
          className="mt-6 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Weitere Nachricht aufnehmen
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Timer ring */}
      <div className="flex flex-col items-center gap-4">
        <div className="relative flex h-32 w-32 items-center justify-center">
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="46" fill="none" stroke="#e2e8f0" strokeWidth="8" />
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              stroke={remaining <= 20 ? "#ef4444" : "#3b82f6"}
              strokeWidth="8"
              strokeDasharray={`${2 * Math.PI * 46}`}
              strokeDashoffset={`${2 * Math.PI * 46 * (1 - progress / 100)}`}
              strokeLinecap="round"
              style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s" }}
            />
          </svg>
          <span className={`text-2xl font-bold tabular-nums ${remaining <= 20 ? "text-red-500" : "text-slate-800"}`}>
            {state === "recording" ? formatTime(remaining) : formatTime(MAX_SECONDS)}
          </span>
        </div>

        {state === "recording" && (
          <div className="flex items-center gap-2 text-sm text-red-500">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
            </span>
            Aufnahme läuft… {formatTime(elapsed)}
          </div>
        )}
      </div>

      {/* Controls */}
      {state === "idle" && (
        <button
          onClick={startRecording}
          className="w-full rounded-xl bg-red-500 py-4 text-lg font-semibold text-white hover:bg-red-400"
        >
          Aufnahme starten
        </button>
      )}

      {state === "recording" && (
        <button
          onClick={stopRecording}
          className="w-full rounded-xl bg-slate-800 py-4 text-lg font-semibold text-white hover:bg-slate-700"
        >
          Aufnahme stoppen
        </button>
      )}

      {state === "preview" && audioUrl && (
        <div className="space-y-4">
          <audio src={audioUrl} controls className="w-full" />
          <div className="flex gap-3">
            <button
              onClick={upload}
              className="flex-1 rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-500"
            >
              Absenden
            </button>
            <button
              onClick={discard}
              className="flex-1 rounded-xl border border-slate-300 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Verwerfen
            </button>
          </div>
        </div>
      )}

      {state === "uploading" && (
        <div className="text-center text-slate-500">Wird hochgeladen…</div>
      )}

      {(state === "error") && (
        <div className="space-y-3">
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{errorMsg}</p>
          <button
            onClick={discard}
            className="w-full rounded-xl border border-slate-300 py-3 font-semibold text-slate-700 hover:bg-slate-50"
          >
            Erneut versuchen
          </button>
        </div>
      )}
    </div>
  );
}
