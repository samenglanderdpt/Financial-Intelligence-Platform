"use server";

import { redirect } from "next/navigation";
import { passwordSchema } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type UpdatePasswordState = { error?: string };

export async function updatePassword(
  _state: UpdatePasswordState,
  formData: FormData,
): Promise<UpdatePasswordState> {
  const password = formData.get("password");
  const confirmation = formData.get("passwordConfirmation");
  const parsed = passwordSchema.safeParse(password);

  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Enter a valid password." };
  if (password !== confirmation) return { error: "The passwords do not match." };

  const supabase = await createClient();
  const { data: claims, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError || !claims?.claims) return { error: "This reset link is invalid or expired. Request a new one." };

  const { error } = await supabase.auth.updateUser({ password: parsed.data });
  if (error) return { error: "The password could not be updated. Request a new reset link and try again." };

  redirect("/dashboard");
}
