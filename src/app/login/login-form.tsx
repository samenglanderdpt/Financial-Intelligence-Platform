"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});

  return (
    <form action={action} className="mt-8 space-y-5">
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="email">Email</label>
        <input autoComplete="email" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-emerald-800 focus:ring-4 focus:ring-emerald-100" id="email" name="email" required type="email" />
      </div>
      <div>
        <div className="mb-2 flex items-center justify-between gap-4">
          <label className="block text-sm font-medium text-slate-700" htmlFor="password">Password</label>
          <Link className="text-sm font-semibold text-emerald-900 hover:text-emerald-700" href="/forgot-password">Forgot password?</Link>
        </div>
        <input autoComplete="current-password" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-emerald-800 focus:ring-4 focus:ring-emerald-100" id="password" minLength={8} name="password" required type="password" />
      </div>
      {state.error ? <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{state.error}</p> : null}
      <button className="w-full rounded-xl bg-emerald-950 px-5 py-3 font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "Signing in…" : "Sign in securely"}
      </button>
    </form>
  );
}
