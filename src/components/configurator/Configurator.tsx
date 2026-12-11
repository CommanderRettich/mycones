"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  PACK_TYPE_LABELS, PAPER_LABELS, PAPERS, coneCount, productTitle, unitCount,
  type PackType, type Paper, type Product,
} from "@/lib/catalog";
import { packTypesFor, productsFor } from "@/lib/price-list";
import { conesPerMc, formatEuro, formatInt, formatPercent, lineTotals, mcPrice, shelfMargin, shelfProfitPerMc } from "@/lib/pricing";
import { MAX_MC_PER_LINE } from "@/lib/checkout";
import { useCart } from "@/hooks/useCart";
import { track } from "@/lib/track";
import { pillClass } from "@/components/ui/pill";

function isPaper(v: string | null): v is Paper {
  return PAPERS.some((p) => p === v);
}

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="mb-7">
      <legend className="mb-3 text-[15px] font-bold">{title}</legend>
      {children}
    </fieldset>
  );
}

function Row({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="text-sm text-[#bbb]">{label}</dt>
      <dd className="text-right tabular-nums">
        {value}
        {sub && <span className="block text-xs text-[#bbb]">{sub}</span>}
      </dd>
    </div>
  );
}

function ProductCard({ p, active, onSelect }: { p: Product; active: boolean; onSelect: () => void }) {
  const margin = shelfMargin(p);
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`flex flex-col rounded-[14px] px-4 py-3.5 text-left transition-colors ${
        active ? "border-2 border-ink bg-cherry-soft" : "border border-[#e5e5e5] bg-white hover:border-[#999]"
      }`}
    >
      <span className="font-bold">{productTitle(p)}</span>
      {p.colour && <span className="text-sm text-[#555]">{p.colour}</span>}
      <span className="mt-1 text-sm text-[#555]">
        {p.sizeMm} mm{p.filterMm !== null ? `, filter ${p.filterMm} mm` : ""}
      </span>
      <span className="text-sm text-[#555]">
        {p.packsPerBox !== null ? `${formatInt(p.packsPerBox)} packs per ${p.unit}, ` : ""}
        {unitCount(p.boxesPerMc, p.unit)} per carton
      </span>
      <span className="mt-2 font-semibold tabular-nums">{formatEuro(mcPrice(p))} per master carton</span>
      {p.shelfPrice !== null && margin !== null && (
        <span className="text-sm font-semibold text-leaf">
          Shelf price {formatEuro(p.shelfPrice)}, margin {formatPercent(margin)}
        </span>
      )}
      <span className="mt-1 text-xs text-[#888]">Art. {p.sku}</span>
    </button>
  );
}

/** Remounts when ?paper= changes, so a client-side link like /?paper=coloured#build takes effect. */
export function Configurator() {
  const fromUrl = useSearchParams().get("paper");
  return <ConfiguratorBody key={fromUrl ?? ""} fromUrl={fromUrl} />;
}

function ConfiguratorBody({ fromUrl }: { fromUrl: string | null }) {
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
  const profit = product ? shelfProfitPerMc(product) : null;
  const cones = product ? conesPerMc(product) : null;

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
      setNote(`Your cart already holds the maximum of ${MAX_MC_PER_LINE} master cartons for this article.`);
      return;
    }
    track("add_to_cart", { sku: product.sku, mc: added, value: lineTotals(product, added).price });
    setNote(added < mc ? `Added ${added} (limit ${MAX_MC_PER_LINE} per article).` : "Added.");
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <div className="min-w-0">
        <Step title="1. Paper">
          <div className="flex flex-wrap gap-2.5">
            {PAPERS.map((p) => (
              <button key={p} type="button" aria-pressed={paper === p} onClick={() => setPaper(p)} className={pillClass(paper === p)}>
                {PAPER_LABELS[p]}
              </button>
            ))}
          </div>
        </Step>

        <Step title="2. Pack type">
          <div className="flex flex-wrap gap-2.5">
            {packTypes.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={packType === t}
                className={pillClass(packType === t)}
                onClick={() => {
                  setPackType(t);
                  setSku(null);
                  setNote(null);
                }}
              >
                {PACK_TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </Step>

        <Step title="3. Product">
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]">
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

        <Step title="4. Master cartons">
          <div className="inline-flex items-center overflow-hidden rounded-full border-[1.5px] border-ink">
            <button type="button" onClick={() => changeMc(mc - 1)} className="size-[52px] text-2xl font-bold disabled:opacity-30" disabled={mc <= 1} aria-label="One master carton less">
              −
            </button>
            <label htmlFor="mc-qty" className="sr-only">Master cartons</label>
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
            <button type="button" onClick={() => changeMc(mc + 1)} className="size-[52px] text-2xl font-bold disabled:opacity-30" disabled={mc >= MAX_MC_PER_LINE} aria-label="One master carton more">
              +
            </button>
          </div>
          {product && (
            <p className="mt-2 text-sm text-[#555]">
              1 master carton = {unitCount(product.boxesPerMc, product.unit)}
              {cones !== null ? ` = ${coneCount(cones)}` : ""}
            </p>
          )}
        </Step>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Your order">
        <div className="rounded-3xl bg-ink p-7 text-white">
          <h3 className="mb-4 font-display text-[22px] font-extrabold">Your order</h3>
          {product && totals ? (
            <>
              <dl className="divide-y divide-[#333]">
                <Row label="Product" value={product.name} sub={`${PACK_TYPE_LABELS[product.packType]}, ${product.conesPerPack ?? "tbc"} cones`} />
                <Row label="Article" value={product.sku} />
                <Row label="Master cartons" value={String(mc)} />
                <Row label="Total cones" value={formatInt(totals.cones)} />
                <Row label="Shelf price (incl. VAT)" value={product.shelfPrice !== null ? `${formatEuro(product.shelfPrice)} per pack` : "tbc"} />
              </dl>
              <div className="mt-4 border-t border-[#333] pt-4">
                <p className="text-sm text-[#bbb]">Your price, excl. VAT</p>
                <p className="font-display text-[40px] leading-tight font-extrabold tabular-nums">{formatEuro(totals.price)}</p>
                <p className="mt-2 text-sm text-[#bbb]">
                  {profit !== null && `Your profit at shelf price: ${formatEuro(profit * mc)} (${formatPercent(shelfMargin(product))}). `}
                  {/* Board wording: retailPerBox is the single-box list price (UVP in the brief), so the saving is UVP minus price. */}
                  You save {formatEuro(totals.margin)} vs. single-box list price.
                </p>
              </div>
              <button
                type="button"
                onClick={addToCart}
                className="mt-6 w-full rounded-full bg-cherry px-5 py-4 font-bold hover:bg-cherry-dark"
              >
                Add to cart
              </button>
              <p className="mt-3 text-center text-xs text-[#bbb]">Shipped by the master carton from Rotterdam</p>
              <p className="mt-2 min-h-5 text-center text-sm" role="status">
                {note && (
                  <>
                    {note} <Link href="/cart" className="font-semibold underline underline-offset-4">Go to cart</Link>
                  </>
                )}
              </p>
            </>
          ) : (
            <p className="text-sm text-[#bbb]">No article for this combination.</p>
          )}
        </div>
      </aside>
    </div>
  );
}
