import { z } from "zod";

export const productionSiteUrl = "https://financial-intelligence-platform-nu.vercel.app";

export const passwordSchema = z
  .string()
  .min(12, "Use at least 12 characters.")
  .max(72, "Use no more than 72 characters.");

export function getSafeRedirectPath(value: string | null) {
  if (!value || !value.startsWith("/")) return "/dashboard";
  const destination = new URL(value, productionSiteUrl);
  if (destination.origin !== productionSiteUrl) return "/dashboard";
  return `${destination.pathname}${destination.search}${destination.hash}`;
}

export function getPasswordRecoveryRedirectUrl() {
  return new URL("/auth/callback?next=/update-password", productionSiteUrl).toString();
}
