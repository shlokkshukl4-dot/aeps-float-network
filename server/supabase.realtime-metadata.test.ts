import { describe, expect, it } from "vitest";

describe("float-request Realtime metadata", () => {
  it("requires publication membership and full replica identity", async () => {
    const accessToken = process.env.SUPABASE_ACCESS_TOKEN!;
    const projectRef = new URL(process.env.VITE_SUPABASE_URL!).hostname.split(".")[0];
    const query = `
      do $$
      begin
        if not exists (
          select 1 from pg_publication_tables
          where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'float_requests'
        ) then
          raise exception 'float_requests is not published to supabase_realtime';
        end if;
        if (select relreplident from pg_class where oid = 'public.float_requests'::regclass) <> 'f' then
          raise exception 'float_requests does not have full replica identity';
        end if;
      end
      $$;
    `;

    const response = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/database/query`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });

    expect(response.status).toBe(201);
  });
});
