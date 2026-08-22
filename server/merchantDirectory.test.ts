import { describe, expect, it, vi } from "vitest";
import { listMerchantDirectory } from "./merchantDirectory";

describe("server-backed merchant directory", () => {
  it("returns a short, browser-safe list of active merchant fields", async () => {
    const originalUrl = process.env.VITE_SUPABASE_URL;
    const originalKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    process.env.VITE_SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role";
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify([
          { id: "merchant-1", name: "Local Cash Point", latitude: 28.61, longitude: 77.2, status: "active" },
          { id: "merchant-2", name: "Counter Two", latitude: null, longitude: null, status: "checking" },
        ]),
        { status: 200 },
      ),
    );

    try {
      await expect(listMerchantDirectory(fetchImpl)).resolves.toEqual([
        { id: "merchant-1", name: "Local Cash Point", latitude: 28.61, longitude: 77.2, status: "active" },
        { id: "merchant-2", name: "Counter Two", latitude: null, longitude: null, status: "checking" },
      ]);
      expect(fetchImpl).toHaveBeenCalledWith(
        expect.stringContaining("/rest/v1/merchants?select=id,name,latitude,longitude,status"),
        expect.objectContaining({ headers: expect.objectContaining({ apikey: "test-service-role" }) }),
      );
    } finally {
      process.env.VITE_SUPABASE_URL = originalUrl;
      process.env.SUPABASE_SERVICE_ROLE_KEY = originalKey;
    }
  });
});
