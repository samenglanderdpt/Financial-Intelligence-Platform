import { createClient } from "@/lib/supabase/server";
import { ImportWizard } from "./import-wizard";
import { rollbackImport } from "./actions";

export default async function ImportsPage() {
  const supabase = await createClient();
  const [{ data: accounts }, { data: batches }] = await Promise.all([
    supabase.from("accounts").select("id,name,mask_last4").eq("is_active", true).order("name"),
    supabase.from("import_batches").select("id,source_filename,status,total_rows,accepted_rows,duplicate_rows,rejected_rows,created_at,rolled_back_at").order("created_at", { ascending: false }).limit(20),
  ]);
  return <section className="mx-auto max-w-6xl"><p className="eyebrow">CSV import</p><h1 className="page-title">Bring in transaction history</h1><p className="page-copy">Map your institution’s columns, inspect normalized amounts, then import atomically. The source file never leaves the authenticated workflow.</p>
    <div className="panel mt-8">{accounts?.length ? <ImportWizard accounts={accounts} /> : <p className="text-sm text-slate-600">Add an active account before importing transactions.</p>}</div>
    <div className="mt-10"><h2 className="text-xl font-semibold">Import history</h2><div className="mt-4 space-y-3">{batches?.length ? batches.map((batch) => <article className="panel flex flex-wrap items-center justify-between gap-4" key={batch.id}><div><p className="font-semibold">{batch.source_filename ?? "CSV import"}</p><p className="mt-1 text-xs text-slate-500">{new Date(batch.created_at).toLocaleString()} · {batch.status}</p></div><div className="flex items-center gap-5 text-sm"><span>{batch.accepted_rows} accepted</span><span>{batch.duplicate_rows} duplicates</span><span>{batch.rejected_rows} rejected</span>{batch.status === "completed" && <form action={rollbackImport}><input name="batchId" type="hidden" value={batch.id}/><button className="text-red-700 hover:underline">Roll back</button></form>}</div></article>) : <div className="empty-state">No imports yet.</div>}</div></div>
  </section>;
}
