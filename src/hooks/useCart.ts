"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { MAX_MC_PER_LINE, isValidMcQuantity } from "@/lib/checkout";
import { knownSkus } from "@/lib/price-list";

export interface CartLine {
  sku: string;
  mc: number;
}

interface CartState {
  lines: CartLine[];
  add: (sku: string, mc: number) => void;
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

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (sku, mc) =>
        set((s) => {
          if (!knownSkus.has(sku)) return s;
          const existing = s.lines.find((l) => l.sku === sku);
          if (existing) {
            return { lines: s.lines.map((l) => (l.sku === sku ? { sku, mc: clamp(l.mc + mc) } : l)) };
          }
          return { lines: [...s.lines, { sku, mc: clamp(mc) }] };
        }),
      setMc: (sku, mc) => set((s) => ({ lines: s.lines.map((l) => (l.sku === sku ? { sku, mc: clamp(mc) } : l)) })),
      remove: (sku) => set((s) => ({ lines: s.lines.filter((l) => l.sku !== sku) })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: "mycones-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
      merge: (persisted, current) => ({ ...current, lines: sanitise(persisted) }),
    },
  ),
);
