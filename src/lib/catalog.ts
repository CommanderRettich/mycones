/**
 * Price list types and validation. Pure module: no React, no "use client",
 * no path aliases, so node --test can import it directly.
 */

export const PAPERS = ["original", "natural", "hemp", "coloured"] as const;
export type Paper = (typeof PAPERS)[number];

export const PACK_TYPES = ["conical-pack", "blister", "mini-bulk", "slidebox", "basic"] as const;
export type PackType = (typeof PACK_TYPES)[number];

export const PAPER_LABELS: Record<Paper, string> = {
  original: "Original white",
  natural: "Natural",
  hemp: "Bio organic hemp",
  coloured: "Coloured",
};

export const PACK_TYPE_LABELS: Record<PackType, string> = {
  "conical-pack": "Conical Pack",
  blister: "Blister",
  "mini-bulk": "Mini Bulk",
  slidebox: "Slidebox",
  basic: "Basic",
};

export const TRADE_UNITS = ["display", "box"] as const;
export type TradeUnit = (typeof TRADE_UNITS)[number];

export interface Product {
  sku: string;
  brand: "the-original-cones";
  paper: Paper;
  colour: string | null;
  packType: PackType;
  name: string;
  size: string;
  sizeMm: number;
  /** Filter length in mm. null = not confirmed yet. */
  filterMm: number | null;
  conesPerPack: number;
  /** Trade unit inside a mastercarton. */
  unit: TradeUnit;
  /** Packs (consumer units) per display or box. null = not confirmed yet. */
  packsPerBox: number | null;
  boxesPerMc: number;
  /** Net trade price per display box, EUR. */
  wholesalePerBox: number;
  /** Recommended retail value per display box (UVP), EUR. */
  retailPerBox: number;
  /** Recommended shelf price per pack incl. 19 % VAT, EUR. null = not confirmed yet. */
  shelfPrice: number | null;
  /** List price when buying a single box, EUR. null = not confirmed yet. */
  singleBoxPrice: number | null;
}

export interface PriceList {
  currency: "EUR";
  vatRate: number;
  priceListYear: number;
  products: Product[];
}

type Raw = Record<string, unknown>;

function isRecord(v: unknown): v is Raw {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function positive(v: unknown, field: string): number {
  if (typeof v !== "number" || !Number.isFinite(v) || v <= 0) {
    throw new Error(`price list: ${field} must be a positive number`);
  }
  return v;
}

function positiveInt(v: unknown, field: string): number {
  const n = positive(v, field);
  if (!Number.isInteger(n)) throw new Error(`price list: ${field} must be an integer`);
  return n;
}

function nullable<T>(v: unknown, read: (x: unknown) => T): T | null {
  return v === null || v === undefined ? null : read(v);
}

function text(v: unknown, field: string): string {
  if (typeof v !== "string" || v.trim() === "") throw new Error(`price list: ${field} must be a non-empty string`);
  return v;
}

function oneOf<T extends string>(v: unknown, allowed: readonly T[], field: string): T {
  const hit = allowed.find((a) => a === v);
  if (hit === undefined) throw new Error(`price list: ${field} has unknown value ${String(v)}`);
  return hit;
}

function parseProduct(raw: unknown, i: number): Product {
  if (!isRecord(raw)) throw new Error(`price list: product ${i} is not an object`);
  const f = (name: string) => `products[${i}].${name}`;
  const sku = text(raw.sku, f("sku"));
  if (!/^\d{3}-\d{4}$/.test(sku)) throw new Error(`price list: ${f("sku")} has unexpected format`);
  return {
    sku,
    brand: oneOf(raw.brand, ["the-original-cones"] as const, f("brand")),
    paper: oneOf(raw.paper, PAPERS, f("paper")),
    colour: nullable(raw.colour, (x) => text(x, f("colour"))),
    packType: oneOf(raw.packType, PACK_TYPES, f("packType")),
    name: text(raw.name, f("name")),
    size: text(raw.size, f("size")),
    sizeMm: positive(raw.sizeMm, f("sizeMm")),
    filterMm: nullable(raw.filterMm, (x) => positive(x, f("filterMm"))),
    conesPerPack: positiveInt(raw.conesPerPack, f("conesPerPack")),
    unit: oneOf(raw.unit, TRADE_UNITS, f("unit")),
    packsPerBox: nullable(raw.packsPerBox, (x) => positiveInt(x, f("packsPerBox"))),
    boxesPerMc: positiveInt(raw.boxesPerMc, f("boxesPerMc")),
    wholesalePerBox: positive(raw.wholesalePerBox, f("wholesalePerBox")),
    retailPerBox: positive(raw.retailPerBox, f("retailPerBox")),
    shelfPrice: nullable(raw.shelfPrice, (x) => positive(x, f("shelfPrice"))),
    singleBoxPrice: nullable(raw.singleBoxPrice, (x) => positive(x, f("singleBoxPrice"))),
  };
}

/** Validates the price list file. Throws on the first bad value, so a broken file fails the build. */
export function parsePriceList(raw: unknown): PriceList {
  if (!isRecord(raw)) throw new Error("price list: root is not an object");
  if (raw.currency !== "EUR") throw new Error("price list: currency must be EUR");
  const vatRate = positive(raw.vatRate, "vatRate");
  const priceListYear = positiveInt(raw.priceListYear, "priceListYear");
  if (!Array.isArray(raw.products)) throw new Error("price list: products must be an array");
  const products = raw.products.map(parseProduct);
  const seen = new Set<string>();
  for (const p of products) {
    if (seen.has(p.sku)) throw new Error(`price list: duplicate sku ${p.sku}`);
    seen.add(p.sku);
  }
  return { currency: "EUR", vatRate, priceListYear, products };
}

export function paperLabel(p: Pick<Product, "paper" | "colour">): string {
  return p.paper === "coloured" && p.colour ? `Coloured, ${p.colour}` : PAPER_LABELS[p.paper];
}

/** Short paper names for the product table. */
export const PAPER_SHORT: Record<Paper, string> = {
  original: "Original",
  natural: "Natural",
  hemp: "Hemp",
  coloured: "Coloured",
};

/** "3 displays", "1 box". */
export function unitCount(n: number, unit: TradeUnit): string {
  if (n === 1) return `1 ${unit}`;
  return `${n} ${unit === "box" ? "boxes" : "displays"}`;
}

export function coneCount(n: number): string {
  return `${n} ${n === 1 ? "cone" : "cones"}`;
}

/** "King Size, 3 cones" */
export function productTitle(p: Pick<Product, "name" | "conesPerPack">): string {
  return `${p.name}, ${coneCount(p.conesPerPack)}`;
}

/** "King Size, Conical Pack, 3 cones": enough to tell articles apart in cart and order. */
export function productLine(p: Pick<Product, "name" | "packType" | "conesPerPack">): string {
  return `${p.name}, ${PACK_TYPE_LABELS[p.packType]}, ${coneCount(p.conesPerPack)}`;
}
