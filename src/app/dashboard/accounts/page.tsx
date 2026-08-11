import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatMinor } from "@/lib/money";
import { AccountForm } from "./account-form";
import { archiveAccount } from "./actions";

export default async function AccountsPage() {
  const supabase = await createClient();
  const { data: accounts } = await supabase.from("accounts").select("id,name,account_kind,scope,mask_last4,current_balance_minor,currency_code,is_active,institutions(name)").order("created_at");
  return <section className="mx-auto max-w-6xl">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Accounts</p><h1 className="page-title">Your financial accounts</h1><p className="page-copy">Add accounts manually before importing their history.</p></div><Link className="primary-button" href="/dashboard/imports">Import transactions</Link></div>
    <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.9fr]">
      <div className="space-y-3">
        {accounts?.length ? accounts.map((account) => <article className="panel flex items-center justify-between gap-4" key={account.id}>
          <div><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{account.institutions?.name ?? "Manual"} · {account.scope}</p><h2 className="mt-1 font-semibold">{account.name} {account.mask_last4 ? `••${account.mask_last4}` : ""}</h2><p className="mt-1 text-sm text-slate-500">{account.account_kind.replace("_", " ")}</p></div>
          <div className="text-right"><p className="font-semibold tabular-nums">{formatMinor(account.current_balance_minor, account.currency_code)}</p>{account.is_active && <form action={archiveAccount} className="mt-2"><input name="accountId" type="hidden" value={account.id}/><button className="text-xs text-slate-500 hover:text-red-700">Archive</button></form>}</div>
        </article>) : <div className="empty-state"><h2 className="font-semibold">No accounts yet</h2><p className="mt-2 text-sm text-slate-500">Add your first account using the form.</p></div>}
      </div>
      <aside className="panel h-fit"><h2 className="text-lg font-semibold">Add an account</h2><p className="mb-5 mt-1 text-sm text-slate-500">Only the masked ending is stored, never the full account number.</p><AccountForm /></aside>
    </div>
  </section>;
}
