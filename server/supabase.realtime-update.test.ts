import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

describe("float-request live update flow", () => {
  it("delivers a matched status update to a subscribed browser client", async () => {
    const projectUrl = process.env.VITE_SUPABASE_URL!;
    const anonKey = process.env.VITE_SUPABASE_ANON_KEY!;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const merchantId = process.env.VITE_DEMO_MERCHANT_ID!;
    const admin = createClient(projectUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const browser = createClient(projectUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });

    const { data: request, error: insertError } = await admin
      .from("float_requests")
      .insert({ merchant_id: merchantId, amount: 1, status: "pending" })
      .select("id")
      .single<{ id: string }>();
    expect(insertError).toBeNull();
    expect(request?.id).toBeTruthy();

    const channel = browser
      .channel(`float-request-live-check-${request!.id}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "float_requests", filter: `id=eq.${request!.id}` }, (payload) => {
        if ((payload.new as { status?: string }).status === "matched") receivedUpdate.resolve(payload);
      });

    let receivedUpdate: { resolve: (payload: unknown) => void; reject: (error: Error) => void };
    const updateReceived = new Promise<unknown>((resolve, reject) => {
      receivedUpdate = { resolve, reject };
    });
    const subscribed = new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("Timed out waiting for Realtime subscription")), 10_000);
      channel.subscribe((status) => {
        if (status === "SUBSCRIBED") {
          clearTimeout(timeout);
          resolve();
        }
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          clearTimeout(timeout);
          reject(new Error(`Realtime subscription failed: ${status}`));
        }
      });
    });

    try {
      await subscribed;
      const { error: updateError } = await admin.from("float_requests").update({ status: "matched" }).eq("id", request!.id);
      expect(updateError).toBeNull();

      const payload = await Promise.race([
        updateReceived,
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("Timed out waiting for matched Realtime payload")), 10_000)),
      ]);
      expect((payload as { new: { id: string; status: string } }).new).toMatchObject({ id: request!.id, status: "matched" });
    } finally {
      await browser.removeChannel(channel);
      await admin.from("float_requests").delete().eq("id", request!.id);
    }
  }, 30_000);
});
