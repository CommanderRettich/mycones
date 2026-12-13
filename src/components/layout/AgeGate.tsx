"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const KEY = "mycones-age-18";
/** Imprint and privacy policy must stay reachable without the age check. */
const OPEN_PATHS = new Set(["/imprint", "/privacy"]);
const EVENT = "mycones-age";

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Fallback when storage is blocked: the answer holds for this page load. */
let confirmedInMemory = false;

function confirmed(): boolean {
  if (confirmedInMemory) return true;
  try {
    return localStorage.getItem(KEY) === "yes";
  } catch {
    return false;
  }
}

/** Age check on first visit, on every entry page. Rendered on the server too, so nothing shows before the answer. */
export function AgeGate() {
  const confirmedNow = useSyncExternalStore(subscribe, confirmed, () => false);
  const pathname = usePathname();
  const ok = confirmedNow || OPEN_PATHS.has(pathname);
  const [denied, setDenied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const yesRef = useRef<HTMLButtonElement>(null);

  // While the gate is open the page behind it is inert: no Tab, no click, no screen reader.
  useEffect(() => {
    if (ok) return;
    const others = Array.from(document.body.children).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el !== ref.current,
    );
    for (const el of others) el.inert = true;
    yesRef.current?.focus();
    return () => {
      for (const el of others) el.inert = false;
    };
  }, [ok]);

  if (ok) return null;

  function yes() {
    confirmedInMemory = true;
    try {
      localStorage.setItem(KEY, "yes");
    } catch {
      // Private mode without storage: the gate shows again on the next visit.
    }
    window.dispatchEvent(new Event(EVENT));
  }

  return (
    <div ref={ref} className="fixed inset-0 z-50 flex items-center justify-center bg-ink/95 p-4" role="dialog" aria-modal="true" aria-labelledby="age-title">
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
            <button ref={yesRef} type="button" onClick={yes} className="flex-1 rounded-full bg-cherry px-5 py-3 font-semibold text-white hover:bg-cherry-dark">
              Yes, I am 18+
            </button>
            <button type="button" onClick={() => setDenied(true)} className="flex-1 rounded-full border border-black/20 px-5 py-3 font-semibold hover:bg-black/5">
              No
            </button>
          </div>
        )}
        <p className="mt-6 text-xs text-black/60">
          <Link href="/imprint" className="underline underline-offset-4">Imprint</Link>
          {" · "}
          <Link href="/privacy" className="underline underline-offset-4">Privacy policy</Link>
        </p>
      </div>
    </div>
  );
}
