import { describe, expect, it } from "vitest";

describe("configured Supabase management connection", () => {
  it("accepts the Supabase personal access token for the current project", async () => {
    const accessToken = process.env.SUPABASE_ACCESS_TOKEN;
    const projectRef = new URL(process.env.VITE_SUPABASE_URL!).hostname.split(".")[0];

    expect(accessToken).toBeTruthy();
    expect(projectRef).toMatch(/^[a-z0-9]+$/i);

    const response = await fetch(`https://api.supabase.com/v1/projects/${projectRef}`, {
      headers: { Authorization: `Bearer ${accessToken!}` },
    });

    expect(response.ok).toBe(true);
    await expect(response.json()).resolves.toMatchObject({ ref: projectRef });
  });
});
