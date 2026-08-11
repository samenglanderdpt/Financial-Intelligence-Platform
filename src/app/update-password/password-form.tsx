"use client";

import { useActionState } from "react";
import { updatePassword } from "./actions";

export function PasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, {});

  return (
    <form action={action} className="mt-8 space-y-5">
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="password">New password</label>
        <input autoComplete="new-password" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-emerald-800 focus:ring-4 focus:ring-emerald-100" id="password" minLength={12} name="password" required type="password" />
        <p className="mt-2 text-xs text-slate-500">Use at least 12 characters.</p>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="passwordConfirmation">Confirm new password</label>
        <input autoComplete="new-password" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-emerald-800 focus:ring-4 focus:ring-emerald-100" id="passwordConfirmation" minLength={12} name="passwordConfirmation" required type="password" />
      </div>
      {state.error ? <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{state.error}</p> : null}
      <button className="w-full rounded-xl bg-emerald-950 px-5 py-3 font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "Saving…" : "Set password"}
      </button>
    </form>
  );
}
