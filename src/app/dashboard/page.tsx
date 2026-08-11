const sections = [
  ["Application", "Next.js 16.3 foundation ready"],
  ["Authentication", "Supabase SSR boundary configured"],
  ["Database", "Schema begins after Phase 1A approval"],
  ["Financial data", "No records imported"],
];

export default function DashboardPage() {
  return (
    <section className="mx-auto max-w-6xl">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-800">Overview</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em]">Foundation status</h1>
      <p className="mt-4 max-w-2xl leading-7 text-slate-600">The secure application shell is ready. Financial metrics remain intentionally empty until the schema and security model are approved in Phase 1A.</p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {sections.map(([title, detail]) => <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" key={title}><p className="text-sm text-slate-500">{title}</p><p className="mt-2 font-semibold">{detail}</p></article>)}
      </div>
      <div className="mt-8 rounded-2xl border border-dashed border-emerald-800/30 bg-emerald-50/60 p-6">
        <h2 className="font-semibold">Next checkpoint: Phase 1A</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">Authentication policy, core database schema, Row Level Security, audit logging, generated types, and seed categories.</p>
      </div>
    </section>
  );
}
