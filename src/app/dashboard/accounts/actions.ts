"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { parseMoneyToMinor } from "@/lib/money";

const accountSchema = z.object({
  name: z.string().trim().min(1).max(120),
  institution: z.string().trim().min(1).max(120),
  accountKind: z.enum(["checking", "savings", "credit_card", "brokerage", "retirement", "cash", "other"]),
  scope: z.enum(["personal", "business"]),
  maskLast4: z.string().trim().regex(/^[0-9A-Za-z]{2,4}$/).or(z.literal("")),
  currentBalance: z.string().trim(),
});

export type AccountActionState = { error?: string; success?: string };

export async function createAccount(_: AccountActionState, formData: FormData): Promise<AccountActionState> {
  const parsed = accountSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Check the required account fields and try again." };
  const balance = parsed.data.currentBalance ? parseMoneyToMinor(parsed.data.currentBalance) : null;
  if (parsed.data.currentBalance && balance === null) return { error: "Enter the balance in dollars, such as 1250.50." };

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return { error: "Your session expired. Sign in again." };

  const normalized = parsed.data.institution.toLowerCase();
  const { data: existing } = await supabase.from("institutions").select("id").eq("normalized_name", normalized).maybeSingle();
  let institutionId = existing?.id;
  if (!institutionId) {
    const { data, error } = await supabase.from("institutions").insert({ user_id: userId, name: parsed.data.institution }).select("id").single();
    if (error) return { error: error.message };
    institutionId = data.id;
  }

  const { data: account, error } = await supabase.from("accounts").insert({
    user_id: userId,
    institution_id: institutionId,
    name: parsed.data.name,
    account_kind: parsed.data.accountKind,
    scope: parsed.data.scope,
    mask_last4: parsed.data.maskLast4 || null,
    current_balance_minor: balance,
  }).select("id").single();
  if (error) return { error: error.message };

  if (balance !== null) {
    const { error: snapshotError } = await supabase.from("balance_snapshots").insert({
      user_id: userId,
      account_id: account.id,
      current_balance_minor: balance,
      captured_at: new Date().toISOString(),
      source: "manual",
    });
    if (snapshotError) return { error: `Account saved, but its opening balance snapshot failed: ${snapshotError.message}` };
  }
  revalidatePath("/dashboard/accounts");
  revalidatePath("/dashboard");
  return { success: "Account added." };
}

export async function archiveAccount(formData: FormData) {
  const accountId = z.string().uuid().safeParse(formData.get("accountId"));
  if (!accountId.success) return;
  const supabase = await createClient();
  await supabase.from("accounts").update({ is_active: false, closed_at: new Date().toISOString() }).eq("id", accountId.data);
  revalidatePath("/dashboard/accounts");
}
