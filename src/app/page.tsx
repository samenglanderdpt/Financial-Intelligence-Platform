import Link from "next/link";
import { ArrowRight, Database, LockKeyhole, RefreshCw } from "lucide-react";

const foundations = [
  {
    icon: LockKeyhole,
    title: "Private by design",
    body: "Authenticated routes, server-only credentials, and row-level access controls form the security boundary.",
  },
  {
    icon: Database,
    title: "One normalized ledger",
    body: "Manual entry, CSV files, and future provider connections will feed the same financial domain model.",
  },
  {
    icon: RefreshCw,
    title: "Traceable data",
    body: "Imports, corrections, classifications, and future insights retain their source and audit history.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#e8f0ee_0,transparent_38%),linear-gradient(180deg,#f7f8f6_0%,#edf1ee_100%)] px-6 py-8 text-slate-950 sm:px-10 lg:px-16">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col rounded-[2rem] border border-white/80 bg-white/72 p-6 shadow-[0_30px_90px_rgba(15,38,32,0.12)] backdrop-blur sm:p-10 lg:p-14">
        <header className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-emerald-950 text-sm font-semibold text-white">FI</div>
            <div>
              <p className="font-semibold tracking-tight">Financial Intelligence</p>
              <p className="text-xs text-slate-500">Private personal platform</p>
            </div>
          </div>
          <Link className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold transition hover:border-emerald-900 hover:text-emerald-950" href="/login">
            Sign in
          </Link>
        </header>

        <section className="grid flex-1 items-center gap-14 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.22em] text-emerald-800">Foundation established</p>
            <h1 className="max-w-4xl text-5xl font-semibold tracking-[-0.055em] text-balance sm:text-6xl lg:text-7xl">
              Your complete financial picture, built on trustworthy data.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600">
              A secure workspace for personal and business accounts, transactions, investments, cash flow, and evidence-backed financial insights.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link className="inline-flex items-center gap-2 rounded-full bg-emerald-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900" href="/dashboard">
                Open secure workspace <ArrowRight className="size-4" />
              </Link>
              <span className="text-sm text-slate-500">Phase 0 · Application foundation</span>
            </div>
          </div>

          <div className="grid gap-4">
            {foundations.map(({ icon: Icon, title, body }) => (
              <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm" key={title}>
                <div className="mb-4 grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-900">
                  <Icon className="size-5" />
                </div>
                <h2 className="font-semibold tracking-tight">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
              </article>
            ))}
          </div>
        </section>

        <footer className="border-t border-slate-200 pt-5 text-xs text-slate-500">No financial data is stored in this foundation release.</footer>
      </div>
    </main>
  );
}
