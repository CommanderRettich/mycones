import raw from "@/data/price-list-2026.json";
import { parsePriceList, type PackType, type Paper, type Product, PACK_TYPES } from "@/lib/catalog";

/** Validated at module load: a broken price file fails the build instead of showing wrong prices. */
export const priceList = parsePriceList(raw);
export const products: readonly Product[] = priceList.products;
export const knownSkus: ReadonlySet<string> = new Set(products.map((p) => p.sku));

export function productBySku(sku: string): Product | undefined {
  return products.find((p) => p.sku === sku);
}

export function packTypesFor(paper: Paper): PackType[] {
  return PACK_TYPES.filter((t) => products.some((p) => p.paper === paper && p.packType === t));
}

export function productsFor(paper: Paper, packType: PackType): Product[] {
  return products.filter((p) => p.paper === paper && p.packType === packType);
}
