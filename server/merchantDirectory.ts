export type MerchantDirectoryEntry = {
  id: string;
  name: string;
  latitude: number | null;
  longitude: number | null;
  status: string | null;
};

const isDirectoryEntry = (value: unknown): value is MerchantDirectoryEntry => {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  return typeof entry.id === "string" && typeof entry.name === "string";
};

export async function listMerchantDirectory(fetchImpl: typeof fetch = fetch): Promise<MerchantDirectoryEntry[]> {
  const projectUrl = process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!projectUrl || !serviceRoleKey) return [];

  const response = await fetchImpl(
    `${projectUrl}/rest/v1/merchants?select=id,name,latitude,longitude,status&status=neq.inactive&limit=20`,
    {
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
      },
    },
  );

  if (!response.ok) throw new Error("Nearby merchant directory is unavailable");
  const payload = (await response.json()) as unknown;
  return Array.isArray(payload) ? payload.filter(isDirectoryEntry).slice(0, 20) : [];
}
