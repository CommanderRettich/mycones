/**
 * Calculation rules from the brief (price list 2026). Pure module, tested with node --test.
 * Money is calculated in cents to avoid float drift. null in, null out: a missing
 * value is never treated as zero.
 */
import type { Product } from "./catalog";

export const VAT_RATE = 0.19;

const cents = (eur: number) => Math.round(eur * 100);
const eur = (c: number) => c / 100;

/** Price per mastercarton = wholesale per box × boxes per MC. */
export function mcPrice(p: Product): number {
  return eur(cents(p.wholesalePerBox) * p.boxesPerMc);
}

/** Retail value per mastercarton (UVP) = retail per box × boxes per MC. */
export function mcRetail(p: Product): number {
  return eur(cents(p.retailPerBox) * p.boxesPerMc);
}

/** Margin per mastercarton at UVP = UVP − price. */
export function mcMargin(p: Product): number {
  return eur(cents(mcRetail(p)) - cents(mcPrice(p)));
}

export function packsPerMc(p: Product): number | null {
  return p.packsPerBox === null ? null : p.packsPerBox * p.boxesPerMc;
}

/** Cones per mastercarton = pcs × qty per box × boxes per MC. */
export function conesPerMc(p: Product): number | null {
  const packs = packsPerMc(p);
  return packs === null ? null : packs * p.conesPerPack;
}

/** Purchase price per pack = wholesale per box / packs per box. */
export function costPerPack(p: Product): number | null {
  return p.packsPerBox === null ? null : p.wholesalePerBox / p.packsPerBox;
}

/** Shelf margin = (shelf / 1.19 − cost per pack) / (shelf / 1.19), as a fraction. */
export function shelfMargin(p: Product, vatRate = VAT_RATE): number | null {
  const cost = costPerPack(p);
  if (cost === null || p.shelfPrice === null) return null;
  const net = p.shelfPrice / (1 + vatRate);
  return (net - cost) / net;
}

/** Profit per mastercarton when every pack sells at the shelf price (net of VAT). */
export function shelfProfitPerMc(p: Product, vatRate = VAT_RATE): number | null {
  const packs = packsPerMc(p);
  if (packs === null || p.shelfPrice === null) return null;
  const netRevenue = cents((p.shelfPrice / (1 + vatRate)) * packs);
  return eur(netRevenue - cents(mcPrice(p)));
}

/** Saving per mastercarton against buying the same boxes at the single-box list price. */
export function savingVsSingleBox(p: Product): number | null {
  if (p.singleBoxPrice === null) return null;
  return eur((cents(p.singleBoxPrice) - cents(p.wholesalePerBox)) * p.boxesPerMc);
}

export interface LineTotals {
  mc: number;
  price: number;
  retail: number;
  margin: number;
  cones: number | null;
}

export function lineTotals(p: Product, mc: number): LineTotals {
  const cones = conesPerMc(p);
  return {
    mc,
    price: eur(cents(mcPrice(p)) * mc),
    retail: eur(cents(mcRetail(p)) * mc),
    margin: eur(cents(mcMargin(p)) * mc),
    cones: cones === null ? null : cones * mc,
  };
}

const euroFormat = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });
const intFormat = new Intl.NumberFormat("en-IE");

export function formatEuro(v: number | null): string {
  return v === null ? "tbc" : euroFormat.format(v);
}

export function formatInt(v: number | null): string {
  return v === null ? "tbc" : intFormat.format(v);
}

export function formatPercent(v: number | null): string {
  return v === null ? "tbc" : `${Math.round(v * 100)} %`;
}
