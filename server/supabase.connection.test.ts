import { describe, expect, it } from "vitest";

describe("configured Supabase browser connection", () => {
  it("accepts the configured public anon key on the project settings endpoint", async () => {
    const projectUrl = process.env.VITE_SUPABASE_URL;
    const anonKey = process.env.VITE_SUPABASE_ANON_KEY;

    expect(projectUrl).toMatch(/^https:\/\/[a-z0-9-]+\.supabase\.co$/i);
    expect(anonKey).toBeTruthy();

    const response = await fetch(`${projectUrl}/auth/v1/settings`, {
      headers: { apikey: anonKey! },
    });

    expect(response.ok).toBe(true);
    await expect(response.json()).resolves.toMatchObject({});
  });

  it("accepts an email/password sign-in request and returns a safe invalid-credential response", async () => {
    const projectUrl = process.env.VITE_SUPABASE_URL;
    const anonKey = process.env.VITE_SUPABASE_ANON_KEY;

    const response = await fetch(`${projectUrl}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        apikey: anonKey!,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: "connectivity-check@aeps-float-network.invalid",
        password: "invalid-connectivity-check",
      }),
    });

    expect([400, 401, 422]).toContain(response.status);
    await expect(response.json()).resolves.toMatchObject({});
  });
});
