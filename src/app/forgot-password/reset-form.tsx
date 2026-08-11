"use client";

import { useActionState } from "react";
import { requestPasswordReset } from "./actions";

export function ResetRequestForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, {});

  return (
    <form action={action} className="mt-8 space-y-5">
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="email">Email</label>
        <input autoComplete="email" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-emerald-800 focus:ring-4 focus:ring-emerald-100" id="email" name="email" required type="email" />
      </div>
      {state.error ? <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{state.error}</p> : null}
      {state.success ? <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900" role="status">{state.success}</p> : null}
      <button className="w-full rounded-xl bg-emerald-950 px-5 py-3 font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "Sending…" : "Send secure reset link"}
      </button>
    </form>
  );
}
