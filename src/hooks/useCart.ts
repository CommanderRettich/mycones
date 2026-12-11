"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { MAX_MC_PER_LINE, isValidMcQuantity } from "@/lib/checkout";
import { knownSkus } from "@/lib/price-list";

export interface CartLine {
  sku: string;
  mc: number;
}

interface CartState {
  lines: CartLine[];
  /** Returns how many mastercartons were actually added (the line is capped at MAX_MC_PER_LINE). */
  add: (sku: string, mc: number) => number;
  setMc: (sku: string, mc: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
}

const clamp = (mc: number) => Math.min(MAX_MC_PER_LINE, Math.max(1, Math.floor(mc)));

/** localStorage is foreign input: keep only known articles with whole MC quantities. */
function sanitise(raw: unknown): CartLine[] {
  if (typeof raw !== "object" || raw === null) return [];
  const lines: unknown = (raw as { lines?: unknown }).lines;
  if (!Array.isArray(lines)) return [];
  const out: CartLine[] = [];
  for (const l of lines) {
    if (typeof l !== "object" || l === null) continue;
    const sku: unknown = (l as { sku?: unknown }).sku;
    const mc: unknown = (l as { mc?: unknown }).mc;
    if (typeof sku === "string" && knownSkus.has(sku) && isValidMcQuantity(mc) && !out.some((o) => o.sku === sku)) {
      out.push({ sku, mc });
    }
  }
  return out;
}

/** Blocked or full storage must not break the cart: it then lives in memory for this visit. */
const safeStorage: StateStorage = {
  getItem: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  setItem: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      // ignore, see above
    }
  },
  removeItem: (k) => {
    try {
      localStorage.removeItem(k);
    } catch {
      // ignore, see above
    }
  },
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      add: (sku, mc) => {
        if (!knownSkus.has(sku) || !isValidMcQuantity(mc)) return 0;
        const lines = get().lines;
        const before = lines.find((l) => l.sku === sku)?.mc ?? 0;
        const after = clamp(before + mc);
        if (after === before) return 0;
        set({
          lines: before > 0 ? lines.map((l) => (l.sku === sku ? { sku, mc: after } : l)) : [...lines, { sku, mc: after }],
        });
        return after - before;
      },
      setMc: (sku, mc) => {
        if (!Number.isFinite(mc)) return;
        set((s) => ({ lines: s.lines.map((l) => (l.sku === sku ? { sku, mc: clamp(mc) } : l)) }));
      },
      remove: (sku) => set((s) => ({ lines: s.lines.filter((l) => l.sku !== sku) })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: "mycones-cart",
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ lines: s.lines }),
      merge: (persisted, current) => ({ ...current, lines: sanitise(persisted) }),
    },
  ),
);
