import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PasswordForm } from "./password-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Choose a password" };

export default async function UpdatePasswordPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) redirect("/forgot-password");

  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 px-6 py-12">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-900/5 sm:p-10">
        <Link className="text-sm font-semibold text-emerald-900" href="/">← Financial Intelligence</Link>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight">Choose your password</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">Your recovery link was verified. Set the password you will use for future sign-ins.</p>
        <PasswordForm />
      </section>
    </main>
  );
}
