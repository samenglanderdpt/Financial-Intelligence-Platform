import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";

const nav = [
  ["Overview", "/dashboard"], ["Accounts", "/dashboard/accounts"], ["Transactions", "/dashboard/transactions"], ["CSV Imports", "/dashboard/imports"],
  ["Investments", "#"], ["Debt", "#"], ["Cash Flow", "#"], ["Spending", "#"], ["Income", "#"], ["Recurring", "#"], ["Assets", "#"], ["Goals", "#"], ["Insights", "#"], ["Reports", "#"], ["Documents", "#"], ["Settings", "#"],
];

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) redirect("/login");

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950 lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-slate-800 bg-emerald-950 p-6 text-white lg:min-h-screen lg:border-b-0 lg:border-r">
        <Link className="flex items-center gap-3" href="/dashboard">
          <span className="grid size-10 place-items-center rounded-xl bg-white text-sm font-bold text-emerald-950">FI</span>
          <span><strong className="block text-sm">Financial Intelligence</strong><small className="text-emerald-200">Private workspace</small></span>
        </Link>
        <nav aria-label="Primary" className="mt-10 hidden space-y-1 lg:block">
          {nav.map(([item, href], index) => (
            href === "#" ? <span className="block rounded-lg px-3 py-2 text-sm text-emerald-100/40" key={item}>{item}</span> :
            <Link className={`block rounded-lg px-3 py-2 text-sm ${index === 0 ? "bg-white/12 font-semibold text-white" : "text-emerald-100 hover:bg-white/8 hover:text-white"}`} href={href} key={item}>{item}</Link>
          ))}
        </nav>
        <form action={signOut} className="mt-8 hidden lg:block"><button className="text-sm text-emerald-100 hover:text-white" type="submit">Sign out</button></form>
      </aside>
      <main className="p-6 sm:p-10 lg:p-12">{children}</main>
    </div>
  );
}
