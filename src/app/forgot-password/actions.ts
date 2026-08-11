"use server";

import { z } from "zod";
import { getPasswordRecoveryRedirectUrl } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type ForgotPasswordState = { error?: string; success?: string };

const emailSchema = z.email();

export async function requestPasswordReset(
  _state: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { error: "Enter a valid email address." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: getPasswordRecoveryRedirectUrl(),
  });

  if (error) return { error: "The reset email could not be sent. Please try again shortly." };

  return { success: "If that email belongs to the authorized account, a secure reset link is on its way." };
}
