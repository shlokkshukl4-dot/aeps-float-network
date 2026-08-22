import { describe, expect, it } from "vitest";

describe("demo merchant authentication", () => {
  it("signs in the created demo merchant with its configured temporary credentials", async () => {
    const projectUrl = process.env.VITE_SUPABASE_URL!;
    const anonKey = process.env.VITE_SUPABASE_ANON_KEY!;
    const email = process.env.SUPABASE_DEMO_MERCHANT_EMAIL!;
    const password = process.env.SUPABASE_DEMO_MERCHANT_PASSWORD!;

    const response = await fetch(`${projectUrl}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    expect(response.ok).toBe(true);
    await expect(response.json()).resolves.toMatchObject({
      access_token: expect.any(String),
      user: { email },
    });
  });
});
