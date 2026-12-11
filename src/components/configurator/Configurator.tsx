"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check, Minus, Plus } from "lucide-react";
import { PACK_TYPE_LABELS, PAPER_LABELS, PAPERS, type PackType, type Paper, type Product } from "@/lib/catalog";
import { packTypesFor, productsFor } from "@/lib/price-list";
import {
  conesPerMc, formatEuro, formatInt, formatPercent, lineTotals, mcPrice, savingVsSingleBox,
  shelfMargin, shelfProfitPerMc,
} from "@/lib/pricing";
import { MAX_MC_PER_LINE } from "@/lib/checkout";
import { useCart } from "@/hooks/useCart";
import { track } from "@/lib/track";

function isPaper(v: string | null): v is Paper {
  return PAPERS.some((p) => p === v);
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-black/10 pt-6 first:border-t-0 first:pt-0">
      <legend className="flex items-center gap-3 text-lg font-bold">
        <span className="flex size-8 items-center justify-center rounded-full bg-cherry font-display text-sm text-white">{n}</span>
        {title}
      </legend>
      <div className="mt-4">{children}</div>
    </fieldset>
  );
}

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-colors ${
        active ? "bg-ink text-white ring-ink" : "bg-white ring-black/20 hover:ring-black/50"
      }`}
    >
      {children}
    </button>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5">
      <dt className="text-sm text-white/70">{label}</dt>
      <dd className={`tabular-nums ${strong ? "text-lg font-bold text-white" : "text-white"}`}>{value}</dd>
    </div>
  );
}

function ProductCard({ p, active, onSelect }: { p: Product; active: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`relative flex flex-col rounded-xl p-4 text-left ring-2 transition-colors ${
        active ? "bg-cherry-soft ring-cherry" : "bg-white ring-black/10 hover:ring-black/30"
      }`}
    >
      {active && <Check className="absolute right-3 top-3 size-5 text-cherry" aria-hidden />}
      <span className="text-xs text-black/60">{p.sku}</span>
      <span className="mt-1 font-bold">{p.name}</span>
      {p.colour && <span className="text-sm text-black/70">{p.colour}</span>}
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
        <dt className="text-black/60">Size</dt>
        <dd>{p.size}, {p.sizeMm} mm</dd>
        <dt className="text-black/60">Filter</dt>
        <dd>{p.filter ?? "tbc"}</dd>
        <dt className="text-black/60">Cones / pack</dt>
        <dd>{p.conesPerPack}</dd>
        <dt className="text-black/60">Packs / box</dt>
        <dd>{formatInt(p.packsPerBox)}</dd>
        <dt className="text-black/60">Boxes / carton</dt>
        <dd>{p.boxesPerMc}</dd>
      </dl>
      <span className="mt-3 text-lg font-bold tabular-nums">
        {formatEuro(mcPrice(p))} <span className="text-xs font-normal text-black/60">/ mastercarton, net</span>
      </span>
    </button>
  );
}

export function Configurator() {
  const params = useSearchParams();
  const fromUrl = params.get("paper");
  const [paper, setPaperState] = useState<Paper>(isPaper(fromUrl) ? fromUrl : "original");
  const [packType, setPackType] = useState<PackType>(() => packTypesFor(paper)[0]);
  const [sku, setSku] = useState<string | null>(null);
  const [mc, setMc] = useState(1);
  const [note, setNote] = useState<string | null>(null);
  const add = useCart((s) => s.add);

  const packTypes = useMemo(() => packTypesFor(paper), [paper]);
  const list = useMemo(() => productsFor(paper, packType), [paper, packType]);
  const product = list.find((p) => p.sku === sku) ?? list[0];
  const totals = product ? lineTotals(product, mc) : null;

  function setPaper(next: Paper) {
    setPaperState(next);
    const types = packTypesFor(next);
    if (!types.includes(packType)) setPackType(types[0]);
    setSku(null);
    setNote(null);
  }

  function changeMc(next: number) {
    if (!Number.isFinite(next)) return;
    setMc(Math.min(MAX_MC_PER_LINE, Math.max(1, Math.round(next))));
    setNote(null);
  }

  function addToCart() {
    if (!product || !totals) return;
    const added = add(product.sku, mc);
    if (added === 0) {
      setNote(`Your cart already holds the maximum of ${MAX_MC_PER_LINE} mastercartons for this article.`);
      return;
    }
    track("add_to_cart", { sku: product.sku, mc: added, value: lineTotals(product, added).price });
    setNote(added < mc ? `Added ${added} (limit ${MAX_MC_PER_LINE} per article).` : "Added.");
  }

  return (
    <section id="configurator" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-cherry">The Original Cones · price list 2026</p>
          <h2 className="mt-2 text-3xl font-extrabold">Configure your mastercarton</h2>
        </div>
        <p className="text-sm text-black/60">All prices net, excluding VAT. Sold in whole mastercartons only.</p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <Step n={1} title="Paper">
            <div className="flex flex-wrap gap-2">
              {PAPERS.map((p) => (
                <Choice key={p} active={paper === p} onClick={() => setPaper(p)}>
                  {PAPER_LABELS[p]}
                </Choice>
              ))}
            </div>
          </Step>

          <Step n={2} title="Pack type">
            <div className="flex flex-wrap gap-2">
              {packTypes.map((t) => (
                <Choice
                  key={t}
                  active={packType === t}
                  onClick={() => {
                    setPackType(t);
                    setSku(null);
                    setNote(null);
                  }}
                >
                  {PACK_TYPE_LABELS[t]}
                </Choice>
              ))}
            </div>
            <p className="mt-2 text-xs text-black/60">Only pack types available in {PAPER_LABELS[paper]} paper are shown.</p>
          </Step>

          <Step n={3} title="Product">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((p) => (
                <ProductCard
                  key={p.sku}
                  p={p}
                  active={product?.sku === p.sku}
                  onSelect={() => {
                    setSku(p.sku);
                    setNote(null);
                  }}
                />
              ))}
            </div>
          </Step>

          <Step n={4} title="Number of mastercartons">
            <div className="inline-flex items-center rounded-full ring-1 ring-black/20">
              <button type="button" onClick={() => changeMc(mc - 1)} className="p-3 disabled:opacity-30" disabled={mc <= 1} aria-label="One mastercarton less">
                <Minus className="size-4" aria-hidden />
              </button>
              <label htmlFor="mc-qty" className="sr-only">Mastercartons</label>
              <input
                id="mc-qty"
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_MC_PER_LINE}
                step={1}
                value={mc}
                onChange={(e) => changeMc(e.currentTarget.valueAsNumber)}
                className="w-16 bg-transparent text-center text-lg font-bold tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
              />
              <button type="button" onClick={() => changeMc(mc + 1)} className="p-3 disabled:opacity-30" disabled={mc >= MAX_MC_PER_LINE} aria-label="One mastercarton more">
                <Plus className="size-4" aria-hidden />
              </button>
            </div>
            {product && (
              <p className="mt-2 text-xs text-black/60">
                1 mastercarton = {product.boxesPerMc} boxes
                {product.packsPerBox !== null ? ` = ${formatInt(product.packsPerBox * product.boxesPerMc)} packs` : ""}
                {conesPerMc(product) !== null ? ` = ${formatInt(conesPerMc(product))} cones` : ""}.
              </p>
            )}
          </Step>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Summary">
          <div className="rounded-2xl bg-ink p-6 text-white">
            <h3 className="text-lg font-bold">Summary</h3>
            {product && totals ? (
              <>
                <p className="mt-1 text-sm text-white/70">{product.name}{product.colour ? `, ${product.colour}` : ""}</p>
                <dl className="mt-4 divide-y divide-white/10">
                  <Row label="Article no." value={product.sku} />
                  <Row label="Mastercartons" value={String(mc)} />
                  <Row label="Cones in total" value={formatInt(totals.cones)} />
                  <Row label="Retail value (RRP)" value={formatEuro(totals.retail)} />
                  <Row label="Your price, net" value={formatEuro(totals.price)} strong />
                  <Row label="Margin at RRP" value={formatEuro(totals.margin)} />
                </dl>
                <dl className="mt-4 divide-y divide-white/10 rounded-xl bg-white/5 px-4 py-2">
                  <Row label="Shelf price / pack" value={formatEuro(product.shelfPrice)} />
                  <Row label="Shelf margin" value={formatPercent(shelfMargin(product))} />
                  <Row label="Profit / mastercarton" value={formatEuro(shelfProfitPerMc(product))} />
                  <Row label="Saving vs single box" value={formatEuro(savingVsSingleBox(product))} />
                </dl>
                <button
                  type="button"
                  onClick={addToCart}
                  className="mt-6 w-full rounded-full bg-cherry px-5 py-3 font-semibold hover:bg-cherry-dark"
                >
                  Add {mc} mastercarton{mc === 1 ? "" : "s"} to cart
                </button>
                <p className="mt-3 min-h-5 text-center text-sm" role="status">
                  {note && (
                    <>
                      {note} <Link href="/cart" className="font-semibold underline underline-offset-4">Go to cart</Link>
                    </>
                  )}
                </p>
              </>
            ) : (
              <p className="mt-4 text-sm text-white/70">No article for this combination.</p>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
