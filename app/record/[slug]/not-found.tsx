export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-slate-800">Seite nicht gefunden</h1>
        <p className="mt-2 text-slate-500">
          Der QR-Code führt zu einer ungültigen oder gelöschten Seite.
        </p>
      </div>
    </main>
  );
}
