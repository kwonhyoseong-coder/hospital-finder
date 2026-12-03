"use client";
import type { SearchState } from "./search-machine";
type Stable = Extract<SearchState, { tag: "SUCCESS" | "EMPTY" }>;
type Snapshot = {
  createdAtMonotonic: number;
  state: Stable;
  selectedHospitalId: string | null;
  eligible: boolean;
};
let snapshot: Snapshot | null = null;
let popstateListener: (() => void) | null = null;
const TTL = 300_000;

function disarmPopstate() {
  if (popstateListener && typeof window !== "undefined") {
    window.removeEventListener("popstate", popstateListener);
  }
  popstateListener = null;
}

function armPopstate() {
  if (typeof window === "undefined") return;
  disarmPopstate();
  popstateListener = () => {
    markSearchReturnEligible();
    disarmPopstate();
  };
  window.addEventListener("popstate", popstateListener);
}
export function captureSearchReturn(
  state: SearchState,
  selectedHospitalId: string | null,
  now = performance.now(),
) {
  let stable: Stable | null = null;
  if (state.tag === "SUCCESS" || state.tag === "EMPTY") stable = state;
  else if (
    state.tag === "LOADING_MORE" ||
    (state.tag === "ERROR" && state.context === "load-more")
  )
    stable = {
      tag: "SUCCESS",
      filters: state.filters,
      location: state.location,
      items: state.items,
      pageInfo: state.pageInfo,
    };
  if (stable) {
    snapshot = {
      createdAtMonotonic: now,
      state: structuredClone(stable),
      selectedHospitalId,
      eligible: false,
    };
    armPopstate();
  }
}
export function markSearchReturnEligible() {
  if (snapshot) snapshot.eligible = true;
}
export function consumeSearchReturn(now = performance.now()) {
  const value = snapshot;
  snapshot = null;
  disarmPopstate();
  if (
    !value ||
    !value.eligible ||
    now - value.createdAtMonotonic > TTL ||
    now < value.createdAtMonotonic
  )
    return null;
  const ids =
    value.state.tag === "SUCCESS"
      ? value.state.items.map((item) => item.id)
      : [];
  return {
    state: value.state,
    selectedHospitalId:
      value.selectedHospitalId && ids.includes(value.selectedHospitalId)
        ? value.selectedHospitalId
        : null,
  };
}
export function clearSearchReturn() {
  snapshot = null;
  disarmPopstate();
}
