import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatMinor } from "@/lib/money";

export default async function DashboardPage() {
  const supabase = await createClient();
  const [{ data: accounts }, { count: transactionCount }, { data: imports }] = await Promise.all([
    supabase.from("accounts").select("current_balance_minor,scope,account_kind").eq("is_active", true),
    supabase.from("transactions").select("id", { count: "exact", head: true }),
    supabase.from("import_batches").select("created_at,status").order("created_at", { ascending: false }).limit(1),
  ]);
  const cash = accounts?.filter((account) => ["checking", "savings", "cash"].includes(account.account_kind)).reduce((sum, account) => sum + (account.current_balance_minor ?? 0), 0) ?? 0;
  const investments = accounts?.filter((account) => ["brokerage", "retirement"].includes(account.account_kind)).reduce((sum, account) => sum + (account.current_balance_minor ?? 0), 0) ?? 0;
  const credit = accounts?.filter((account) => account.account_kind === "credit_card").reduce((sum, account) => sum + (account.current_balance_minor ?? 0), 0) ?? 0;
  const netWorth = cash + investments - Math.max(credit, 0);
  const sections = [["Net worth", formatMinor(netWorth)], ["Cash", formatMinor(cash)], ["Investments", formatMinor(investments)], ["Credit card debt", formatMinor(credit)]];
  return (
    <section className="mx-auto max-w-6xl">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-800">Overview</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em]">Financial overview</h1>
      <p className="mt-4 max-w-2xl leading-7 text-slate-600">Current balances from active manual accounts. Transaction analytics will populate as history is imported.</p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {sections.map(([title, detail]) => <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" key={title}><p className="text-sm text-slate-500">{title}</p><p className="mt-2 text-2xl font-semibold tabular-nums">{detail}</p></article>)}
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2"><div className="panel"><p className="text-sm text-slate-500">Normalized transactions</p><p className="mt-2 text-2xl font-semibold">{transactionCount ?? 0}</p><Link className="mt-4 inline-block text-sm font-semibold text-emerald-800" href="/dashboard/transactions">View activity →</Link></div><div className="panel"><p className="text-sm text-slate-500">Latest import</p><p className="mt-2 font-semibold">{imports?.[0] ? `${imports[0].status} · ${new Date(imports[0].created_at).toLocaleDateString()}` : "No imports yet"}</p><Link className="mt-4 inline-block text-sm font-semibold text-emerald-800" href="/dashboard/imports">Import CSV →</Link></div></div>
      <div className="mt-8 rounded-2xl border border-dashed border-emerald-800/30 bg-emerald-50/60 p-6">
        <h2 className="font-semibold">Phase 1B workflow</h2><p className="mt-2 text-sm leading-6 text-slate-600">Add an account, export a transaction CSV from its institution, map the columns, inspect the sign convention, and confirm the import.</p>
      </div>
    </section>
  );
}
