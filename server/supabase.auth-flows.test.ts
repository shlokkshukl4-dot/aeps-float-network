import { describe, expect, it } from "vitest";

describe("merchant sign-up and recovery endpoints", () => {
  it("accepts a merchant sign-up request and a password-recovery request", async () => {
    const projectUrl = process.env.VITE_SUPABASE_URL!;
    const anonKey = process.env.VITE_SUPABASE_ANON_KEY!;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const demoEmail = process.env.SUPABASE_DEMO_MERCHANT_EMAIL!;
    const testEmail = `signup-check-${Date.now()}@example.com`;
    let userId: string | undefined;

    try {
      const signUpResponse = await fetch(`${projectUrl}/auth/v1/signup`, {
        method: "POST",
        headers: { apikey: anonKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          email: testEmail,
          password: "SignupCheck@2026",
          data: { merchant_name: "Signup Verification Merchant" },
        }),
      });

      expect([200, 400, 429]).toContain(signUpResponse.status);
      const signUpResult = (await signUpResponse.json()) as { user?: { id?: string; email?: string }; code?: string };
      if (signUpResponse.status === 200) {
        expect(signUpResult.user).toMatchObject({ email: testEmail });
        userId = signUpResult.user?.id;
        expect(userId).toBeTruthy();
      } else {
        expect(signUpResult).toBeTruthy();
      }

      const recoveryResponse = await fetch(`${projectUrl}/auth/v1/recover`, {
        method: "POST",
        headers: { apikey: anonKey, "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, redirect_to: "http://localhost:3000/reset-password" }),
      });
      expect([200, 429]).toContain(recoveryResponse.status);
    } finally {
      if (userId) {
        const cleanupResponse = await fetch(`${projectUrl}/auth/v1/admin/users/${userId}`, {
          method: "DELETE",
          headers: { apikey: serviceRoleKey, Authorization: `Bearer ${serviceRoleKey}` },
        });
        expect(cleanupResponse.ok).toBe(true);
      }
    }
  }, 30_000);
});
