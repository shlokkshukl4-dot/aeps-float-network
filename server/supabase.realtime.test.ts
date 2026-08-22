import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

describe("configured Supabase Realtime publication", () => {
  it("subscribes to public.float_requests updates", async () => {
    const projectUrl = process.env.VITE_SUPABASE_URL!;
    const anonKey = process.env.VITE_SUPABASE_ANON_KEY!;
    const client = createClient(projectUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const channel = client
      .channel(`float-request-publication-check-${Date.now()}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "float_requests" }, () => undefined);

    const status = await new Promise<string>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("Timed out waiting for Realtime subscription")), 10_000);
      channel.subscribe((nextStatus) => {
        if (nextStatus === "SUBSCRIBED") {
          clearTimeout(timeout);
          resolve(nextStatus);
        }
        if (nextStatus === "CHANNEL_ERROR" || nextStatus === "TIMED_OUT") {
          clearTimeout(timeout);
          reject(new Error(`Realtime subscription failed: ${nextStatus}`));
        }
      });
    });

    expect(status).toBe("SUBSCRIBED");
    await client.removeChannel(channel);
  }, 15_000);
});
