import { describe, expect, it } from "vitest";
import { getPasswordRecoveryRedirectUrl, getSafeRedirectPath, passwordSchema } from "./auth";

describe("authentication helpers", () => {
  it("only permits local redirect paths", () => {
    expect(getSafeRedirectPath("/update-password")).toBe("/update-password");
    expect(getSafeRedirectPath("https://attacker.example")).toBe("/dashboard");
    expect(getSafeRedirectPath("//attacker.example")).toBe("/dashboard");
    expect(getSafeRedirectPath("/\\attacker.example")).toBe("/dashboard");
  });

  it("uses the stable production callback for recovery email", () => {
    expect(getPasswordRecoveryRedirectUrl()).toBe(
      "https://financial-intelligence-platform-nu.vercel.app/auth/callback?next=/update-password",
    );
  });

  it("requires a strong password length", () => {
    expect(passwordSchema.safeParse("short").success).toBe(false);
    expect(passwordSchema.safeParse("a secure password").success).toBe(true);
  });
});
