// Browser-local persistence for the planner document.
//
// The whole planner state is one JSON document stored under a single
// localStorage key. On first open there is nothing stored, so the app
// seeds editable demo data built around today (see seedState in state.ts)
// and saves it here. "Reset demo data" in the footer clears the key and
// re-seeds. Nothing leaves the browser.

const STORAGE_KEY = "life-planner-state-v1";

export function loadStoredState(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Returns true when the write succeeded (false in private mode / quota). */
export function saveStoredState(json: string): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, json);
    return true;
  } catch {
    return false;
  }
}

export function clearStoredState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable; the in-memory reset still applies */
  }
}
