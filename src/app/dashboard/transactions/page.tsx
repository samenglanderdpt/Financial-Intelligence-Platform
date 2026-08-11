import { createClient } from "@/lib/supabase/server";
import { formatMinor } from "@/lib/money";

type Props = { searchParams: Promise<{ q?: string; account?: string }> };

export default async function TransactionsPage({ searchParams }: Props) {
  const { q, account } = await searchParams;
  const supabase = await createClient();
  let query = supabase.from("transactions").select("id,transaction_date,description,merchant_name,amount_minor,currency_code,accounts(id,name)").order("transaction_date", { ascending: false }).limit(250);
  if (q?.trim()) query = query.ilike("description", `%${q.trim().replaceAll("%", "\\%").replaceAll("_", "\\_")}%`);
  if (account) query = query.eq("account_id", account);
  const [{ data: transactions }, { data: accounts }] = await Promise.all([query, supabase.from("accounts").select("id,name").eq("is_active", true).order("name")]);
  return <section className="mx-auto max-w-6xl"><p className="eyebrow">Transactions</p><h1 className="page-title">Normalized activity</h1><p className="page-copy">Positive values are inflows. Negative values are outflows.</p>
    <form className="panel mt-8 flex flex-wrap gap-3"><input className="min-w-64 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm" defaultValue={q} name="q" placeholder="Search descriptions"/><select className="rounded-xl border border-slate-300 px-3 py-2 text-sm" defaultValue={account ?? ""} name="account"><option value="">All accounts</option>{accounts?.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><button className="secondary-button">Filter</button></form>
    <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="p-4">Date</th><th className="p-4">Description</th><th className="p-4">Account</th><th className="p-4 text-right">Amount</th></tr></thead><tbody>{transactions?.map((transaction) => <tr className="border-t border-slate-100" key={transaction.id}><td className="p-4 whitespace-nowrap">{transaction.transaction_date}</td><td className="p-4"><strong className="font-medium">{transaction.merchant_name ?? transaction.description}</strong>{transaction.merchant_name && <span className="block text-xs text-slate-500">{transaction.description}</span>}</td><td className="p-4 text-slate-600">{transaction.accounts?.name}</td><td className={`p-4 text-right font-semibold tabular-nums ${transaction.amount_minor > 0 ? "text-emerald-700" : ""}`}>{formatMinor(transaction.amount_minor, transaction.currency_code)}</td></tr>)}</tbody></table></div>{!transactions?.length && <div className="empty-state m-4">No matching transactions.</div>}</div>
  </section>;
}
