export type FloatRequestViewState = "idle" | "broadcasting" | "nearby" | "matched" | "completed" | "error";

export function resolvePostBroadcastState(currentState: FloatRequestViewState): FloatRequestViewState {
  return currentState === "broadcasting" ? "nearby" : currentState;
}
