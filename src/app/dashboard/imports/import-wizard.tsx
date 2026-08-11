"use client";

import { useActionState, useMemo, useState } from "react";
import { fileChecksum, parseCsv, validateTransactionRows, type CsvMapping } from "@/lib/csv";
import { formatMinor } from "@/lib/money";
import { importTransactions, type ImportActionState } from "./actions";

type Account = { id: string; name: string; mask_last4: string | null };
const initialState: ImportActionState = {};

export function ImportWizard({ accounts }: { accounts: Account[] }) {
  const [state, action, pending] = useActionState(importTransactions, initialState);
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [mapping, setMapping] = useState<CsvMapping>({ date: "", description: "", amount: "", merchant: "" });
  const [direction, setDirection] = useState<"inflow-positive" | "outflow-positive">("outflow-positive");
  const [payload, setPayload] = useState("");
  const [preview, setPreview] = useState<{ accepted: Awaited<ReturnType<typeof validateTransactionRows>>["accepted"]; rejected: Awaited<ReturnType<typeof validateTransactionRows>>["rejected"] } | null>(null);
  const input = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm";
  const ready = useMemo(() => file && mapping.date && mapping.description && mapping.amount, [file, mapping]);

  async function chooseFile(selected: File | undefined) {
    setPreview(null); setPayload("");
    if (!selected) return;
    if (selected.size > 5_000_000) { alert("Choose a CSV smaller than 5 MB."); return; }
    try {
      const parsed = parseCsv(await selected.text());
      if (parsed.rows.length > 10000) throw new Error("Imports are limited to 10,000 rows.");
      setFile(selected); setHeaders(parsed.headers); setRows(parsed.rows);
      const find = (terms: string[]) => parsed.headers.find((header) => terms.some((term) => header.toLowerCase().includes(term))) ?? "";
      setMapping({ date: find(["date"]), description: find(["description", "memo", "name"]), amount: find(["amount"]), merchant: find(["merchant"]) });
    } catch (error) { alert(error instanceof Error ? error.message : "Could not read CSV."); }
  }

  async function buildPreview(accountId: string) {
    if (!file || !ready || !accountId) return;
    const validated = await validateTransactionRows(rows, mapping, direction);
    setPreview(validated);
    setPayload(JSON.stringify({ accountId, filename: file.name, checksum: await fileChecksum(await file.text()), ...validated }));
  }

  return <form action={action} className="space-y-5">
    <input name="payload" type="hidden" value={payload} />
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium">Account<select className={input} defaultValue="" id="import-account" required><option disabled value="">Select account</option>{accounts.map((account) => <option key={account.id} value={account.id}>{account.name}{account.mask_last4 ? ` ••${account.mask_last4}` : ""}</option>)}</select></label>
      <label className="text-sm font-medium">CSV file<input accept=".csv,text/csv" className={input} onChange={(event) => void chooseFile(event.target.files?.[0])} type="file" /></label>
    </div>
    {headers.length > 0 && <div className="rounded-xl bg-slate-50 p-4"><h3 className="font-semibold">Map columns</h3><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{(["date", "description", "amount", "merchant"] as const).map((field) => <label className="text-xs font-semibold uppercase tracking-wide text-slate-600" key={field}>{field}{field !== "merchant" && " *"}<select className={input} onChange={(event) => { setMapping({ ...mapping, [field]: event.target.value }); setPreview(null); }} value={mapping[field] ?? ""}><option value="">Not mapped</option>{headers.map((header) => <option key={header}>{header}</option>)}</select></label>)}</div>
      <label className="mt-4 block text-sm font-medium">How does the CSV represent purchases?<select className={input} onChange={(event) => { setDirection(event.target.value as typeof direction); setPreview(null); }} value={direction}><option value="outflow-positive">Purchases are positive numbers</option><option value="inflow-positive">Purchases are negative numbers</option></select></label>
      <button className="secondary-button mt-4" disabled={!ready} onClick={() => void buildPreview((document.getElementById("import-account") as HTMLSelectElement).value)} type="button">Validate and preview</button></div>}
    {preview && <div className="rounded-xl border border-slate-200"><div className="grid grid-cols-3 border-b bg-slate-50 px-4 py-3 text-center"><div><strong>{preview.accepted.length}</strong><span className="block text-xs text-slate-500">Valid</span></div><div><strong>{preview.rejected.length}</strong><span className="block text-xs text-slate-500">Rejected</span></div><div><strong>{rows.length}</strong><span className="block text-xs text-slate-500">Total</span></div></div><div className="max-h-64 overflow-auto"><table className="w-full text-left text-sm"><thead className="sticky top-0 bg-white text-xs text-slate-500"><tr><th className="p-3">Date</th><th className="p-3">Description</th><th className="p-3 text-right">Normalized amount</th></tr></thead><tbody>{preview.accepted.slice(0, 25).map((row) => <tr className="border-t" key={row.rowNumber}><td className="p-3">{row.transactionDate}</td><td className="p-3">{row.description}</td><td className="p-3 text-right tabular-nums">{formatMinor(row.amountMinor)}</td></tr>)}</tbody></table></div></div>}
    {state.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
    {state.result && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Imported {state.result.accepted} transactions. {state.result.duplicates} duplicates and {state.result.rejected} invalid rows were excluded.</p>}
    <button className="primary-button disabled:opacity-50" disabled={!payload || pending}>{pending ? "Importing…" : "Confirm import"}</button>
  </form>;
}
