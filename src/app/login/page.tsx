import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 px-6 py-12">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-900/5 sm:p-10">
        <Link className="text-sm font-semibold text-emerald-900" href="/">← Financial Intelligence</Link>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight">Secure sign in</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">Access is limited to the account configured in Supabase. Public registration is intentionally unavailable.</p>
        <LoginForm />
      </section>
    </main>
  );
}
