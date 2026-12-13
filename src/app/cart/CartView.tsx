"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useHydrated } from "@/hooks/useHydrated";
import { productBySku } from "@/lib/price-list";
import { formatEuro, formatInt, lineTotals } from "@/lib/pricing";
import { MAX_MC_PER_LINE } from "@/lib/checkout";
import { paperLabel, productLine } from "@/lib/catalog";
import { track } from "@/lib/track";

export function CartView() {
  const hydrated = useHydrated();
  const { lines, setMc, remove } = useCart();
  if (!hydrated) return <p className="mt-8 text-black/60">Loading cart…</p>;

  const rows = lines.flatMap((l) => {
    const p = productBySku(l.sku);
    return p ? [{ p, t: lineTotals(p, l.mc) }] : [];
  });
  const total = rows.reduce((s, r) => s + Math.round(r.t.price * 100), 0) / 100;
  const retail = rows.reduce((s, r) => s + Math.round(r.t.retail * 100), 0) / 100;
  const mcCount = rows.reduce((s, r) => s + r.t.mc, 0);

  if (rows.length === 0) {
    return (
      <div className="mt-8 rounded-2xl bg-black/[0.03] p-8 text-center">
        <p>Your cart is empty.</p>
        <Link href="/#build" className="mt-4 inline-block rounded-full bg-cherry px-5 py-3 font-semibold text-white hover:bg-cherry-dark">
          Build your order
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
      <ul className="divide-y divide-black/10 rounded-2xl ring-1 ring-black/10">
        {rows.map(({ p, t }) => (
          <li key={p.sku} className="flex flex-wrap items-center gap-4 p-4">
            <div className="min-w-0 basis-full sm:basis-auto sm:flex-1">
              <p className="font-bold">{productLine(p)}</p>
              <p className="text-sm text-black/60">
                {p.sku} · {paperLabel(p)} · {formatInt(t.cones)} cones
              </p>
              <p className="text-sm text-black/60">{formatEuro(lineTotals(p, 1).price)} per master carton</p>
            </div>
            <div className="inline-flex items-center rounded-full ring-1 ring-black/20">
              <button type="button" className="p-2 disabled:opacity-30" disabled={t.mc <= 1} onClick={() => setMc(p.sku, t.mc - 1)} aria-label={`One master carton less of ${p.sku}`}>
                <Minus className="size-4" aria-hidden />
              </button>
              <span className="w-10 text-center font-bold tabular-nums" aria-label="Master cartons">{t.mc}</span>
              <button type="button" className="p-2 disabled:opacity-30" disabled={t.mc >= MAX_MC_PER_LINE} onClick={() => setMc(p.sku, t.mc + 1)} aria-label={`One master carton more of ${p.sku}`}>
                <Plus className="size-4" aria-hidden />
              </button>
            </div>
            <p className="ml-auto w-28 text-right font-bold tabular-nums">{formatEuro(t.price)}</p>
            <button type="button" onClick={() => remove(p.sku)} className="p-2 text-black/50 hover:text-cherry" aria-label={`Remove ${p.sku}`}>
              <Trash2 className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <aside className="rounded-2xl bg-ink p-6 text-white lg:self-start">
        <dl className="space-y-2">
          <div className="flex justify-between"><dt className="text-white/70">Master cartons</dt><dd className="tabular-nums">{mcCount}</dd></div>
          <div className="flex justify-between"><dt className="text-white/70">Retail value (RRP)</dt><dd className="tabular-nums">{formatEuro(retail)}</dd></div>
          <div className="flex justify-between text-lg font-bold"><dt>Total, net</dt><dd className="tabular-nums">{formatEuro(total)}</dd></div>
        </dl>
        <p className="mt-2 text-xs text-white/60">Excluding VAT and shipping.</p>
        <Link href="/checkout" onClick={() => track("begin_checkout", { value: total, mc: mcCount })} className="mt-6 block rounded-full bg-cherry px-5 py-3 text-center font-semibold hover:bg-cherry-dark">
          Continue to checkout
        </Link>
      </aside>
    </div>
  );
}
