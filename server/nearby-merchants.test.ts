import { describe, expect, it } from "vitest";
import { calculateDistanceKm, sortNearbyMerchants, withinRadius } from "../client/src/lib/nearbyMerchants";

describe("nearby merchant helpers", () => {
  it("calculates distance when both merchant coordinates are available", () => {
    const distance = calculateDistanceKm(
      { latitude: 28.6139, longitude: 77.209 },
      { latitude: 28.6148, longitude: 77.2101 },
    );

    expect(distance).not.toBeNull();
    expect(distance!).toBeLessThan(1);
  });

  it("filters the requesting merchant, excludes inactive records, and sorts visible desks by distance", () => {
    const results = sortNearbyMerchants(
      [
        { id: "origin", name: "Origin Desk", latitude: 28.6139, longitude: 77.209, status: "active" },
        { id: "far", name: "Far Desk", latitude: 28.64, longitude: 77.25, status: "active" },
        { id: "near", name: "Near Desk", latitude: 28.6148, longitude: 77.2101, status: "active" },
        { id: "inactive", name: "Inactive Desk", latitude: 28.614, longitude: 77.21, status: "inactive" },
      ],
      "origin",
    );

    expect(results.map((merchant) => merchant.id)).toEqual(["near", "far"]);
    expect(withinRadius(results).map((merchant) => merchant.id)).toEqual(["near"]);
  });
});
