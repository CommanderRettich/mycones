"use client";

import { useState, useSyncExternalStore } from "react";

const KEY = "mycones-age-18";
const EVENT = "mycones-age";

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function confirmed(): boolean {
  try {
    return localStorage.getItem(KEY) === "yes";
  } catch {
    return false;
  }
}

/** Age check on first visit, on every entry page. Rendered on the server too, so nothing shows before the answer. */
export function AgeGate() {
  const ok = useSyncExternalStore(subscribe, confirmed, () => false);
  const [denied, setDenied] = useState(false);
  if (ok) return null;

  function yes() {
    try {
      localStorage.setItem(KEY, "yes");
    } catch {
      // Private mode without storage: the gate shows again on the next visit.
    }
    window.dispatchEvent(new Event(EVENT));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/95 p-4" role="dialog" aria-modal="true" aria-labelledby="age-title">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center">
        <p className="font-display text-2xl font-extrabold">
          my<span className="text-cherry">cones</span>
        </p>
        <h2 id="age-title" className="mt-6 text-xl font-bold">Are you 18 or older?</h2>
        <p className="mt-2 text-sm text-black/70">This site is for adult trade customers only.</p>
        {denied ? (
          <p className="mt-6 rounded-lg bg-cherry-soft p-4 text-sm text-cherry-dark" role="alert">
            Sorry, you need to be 18 or older to visit this site.
          </p>
        ) : (
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={yes} className="flex-1 rounded-full bg-cherry px-5 py-3 font-semibold text-white hover:bg-cherry-dark">
              Yes, I am 18+
            </button>
            <button type="button" onClick={() => setDenied(true)} className="flex-1 rounded-full border border-black/20 px-5 py-3 font-semibold hover:bg-black/5">
              No
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
