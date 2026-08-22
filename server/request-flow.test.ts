import { describe, expect, it } from "vitest";
import { resolvePostBroadcastState } from "../client/src/lib/requestFlow";

describe("float request post-broadcast transition", () => {
  it("always advances the loading broadcast state to nearby results", () => {
    expect(resolvePostBroadcastState("broadcasting")).toBe("nearby");
  });

  it("does not overwrite a live matched or completed state", () => {
    expect(resolvePostBroadcastState("matched")).toBe("matched");
    expect(resolvePostBroadcastState("completed")).toBe("completed");
  });
});
