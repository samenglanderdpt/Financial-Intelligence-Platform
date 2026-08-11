"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const sourceData = z.record(z.string(), z.string());
const acceptedRow = z.object({
  rowNumber: z.number().int().positive(), transactionDate: z.iso.date(), description: z.string().trim().min(1).max(500),
  merchantName: z.string().max(300).nullable(), amountMinor: z.number().int().safe().refine((value) => value !== 0),
  sourceData, fingerprint: z.string().regex(/^[0-9a-f]{64}$/),
});
const rejectedRow = z.object({ rowNumber: z.number().int().positive(), sourceData, errorCode: z.string().min(1).max(80), errorMessage: z.string().min(1).max(500) });
const importSchema = z.object({
  accountId: z.uuid(), filename: z.string().trim().min(1).max(255), checksum: z.string().regex(/^[0-9a-f]{64}$/),
  accepted: z.array(acceptedRow), rejected: z.array(rejectedRow),
}).refine((value) => value.accepted.length + value.rejected.length <= 10000, "Import exceeds 10,000 rows.");

export type ImportActionState = { error?: string; result?: { batchId: string; accepted: number; duplicates: number; rejected: number } };

export async function importTransactions(_: ImportActionState, formData: FormData): Promise<ImportActionState> {
  let payload: unknown;
  try { payload = JSON.parse(String(formData.get("payload"))); } catch { return { error: "The import preview could not be read." }; }
  const parsed = importSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "The import data is invalid." };
  const rows = [...parsed.data.accepted, ...parsed.data.rejected].sort((a, b) => a.rowNumber - b.rowNumber);
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("import_csv_transactions", {
    p_account_id: parsed.data.accountId,
    p_source_filename: parsed.data.filename,
    p_file_checksum: parsed.data.checksum,
    p_rows: rows,
  });
  if (error) return { error: error.message };
  revalidatePath("/dashboard/imports"); revalidatePath("/dashboard/transactions"); revalidatePath("/dashboard");
  return { result: data as ImportActionState["result"] };
}

export async function rollbackImport(formData: FormData) {
  const batchId = z.uuid().safeParse(formData.get("batchId"));
  if (!batchId.success) return;
  const supabase = await createClient();
  await supabase.rpc("rollback_csv_import", { p_batch_id: batchId.data, p_reason: "Rolled back from import history" });
  revalidatePath("/dashboard/imports"); revalidatePath("/dashboard/transactions"); revalidatePath("/dashboard");
}
