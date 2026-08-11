"use client";

import { useActionState } from "react";
import { createAccount, type AccountActionState } from "./actions";

const initialState: AccountActionState = {};

export function AccountForm() {
  const [state, action, pending] = useActionState(createAccount, initialState);
  const input = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100";
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium">Account name<input className={input} name="name" placeholder="Chase checking" required /></label>
      <label className="text-sm font-medium">Institution<input className={input} name="institution" placeholder="Chase" required /></label>
      <label className="text-sm font-medium">Account type<select className={input} name="accountKind" defaultValue="checking"><option value="checking">Checking</option><option value="savings">Savings</option><option value="credit_card">Credit card</option><option value="brokerage">Brokerage</option><option value="retirement">Retirement</option><option value="cash">Cash</option><option value="other">Other</option></select></label>
      <label className="text-sm font-medium">Scope<select className={input} name="scope" defaultValue="personal"><option value="personal">Personal</option><option value="business">Business</option></select></label>
      <label className="text-sm font-medium">Last 2–4 characters<input className={input} maxLength={4} name="maskLast4" placeholder="1234" /></label>
      <label className="text-sm font-medium">Current balance<input className={input} inputMode="decimal" name="currentBalance" placeholder="1250.00" /></label>
      <div className="sm:col-span-2">
        {state.error && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
        {state.success && <p className="mb-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{state.success}</p>}
        <button className="rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50" disabled={pending}>{pending ? "Adding…" : "Add account"}</button>
      </div>
    </form>
  );
}
