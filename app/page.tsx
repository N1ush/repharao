import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-8 px-6 text-center">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold">statroom</h1>
        <p className="text-lg text-slate-600">
          Role-based onboarding MVP for creators and brands.
        </p>
      </div>
      <div className="grid w-full gap-4 sm:grid-cols-2">
        <Link
          href="/auth/signup?role=creator"
          className="rounded-lg bg-blue-600 px-5 py-4 font-semibold text-white transition hover:bg-blue-500"
        >
          I&apos;m a Creator
        </Link>
        <Link
          href="/auth/signup?role=brand"
          className="rounded-lg bg-slate-900 px-5 py-4 font-semibold text-white transition hover:bg-slate-700"
        >
          I&apos;m a Brand
        </Link>
      </div>
      <Link href="/auth/login" className="text-sm text-slate-700 underline">
        Already have an account? Log in.
      </Link>
    </main>
  );
}
