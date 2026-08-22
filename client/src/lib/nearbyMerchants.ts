export type MerchantRecord = {
  id: string;
  name: string;
  latitude?: number | null;
  longitude?: number | null;
  status?: string | null;
};

export type NearbyMerchant = MerchantRecord & {
  distanceKm: number | null;
};

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

export function calculateDistanceKm(
  origin: Pick<MerchantRecord, "latitude" | "longitude">,
  destination: Pick<MerchantRecord, "latitude" | "longitude">,
) {
  if (
    origin.latitude == null ||
    origin.longitude == null ||
    destination.latitude == null ||
    destination.longitude == null
  ) {
    return null;
  }

  const earthRadiusKm = 6371;
  const latitudeDelta = toRadians(destination.latitude - origin.latitude);
  const longitudeDelta = toRadians(destination.longitude - origin.longitude);
  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(origin.latitude)) *
      Math.cos(toRadians(destination.latitude)) *
      Math.sin(longitudeDelta / 2) ** 2;

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function sortNearbyMerchants(rows: MerchantRecord[], originMerchantId: string): NearbyMerchant[] {
  const origin = rows.find((merchant) => merchant.id === originMerchantId);

  return rows
    .filter((merchant) => merchant.id !== originMerchantId && merchant.status !== "inactive")
    .map((merchant) => ({
      ...merchant,
      distanceKm: origin ? calculateDistanceKm(origin, merchant) : null,
    }))
    .sort((left, right) => {
      if (left.distanceKm == null) return 1;
      if (right.distanceKm == null) return -1;
      return left.distanceKm - right.distanceKm;
    });
}

export function withinRadius(merchants: NearbyMerchant[], radiusKm = 1): NearbyMerchant[] {
  return merchants.filter((merchant) => merchant.distanceKm !== null && merchant.distanceKm <= radiusKm);
}
