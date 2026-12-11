import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parsePriceList, type Product } from "../src/lib/catalog.ts";
import {
  mcPrice, mcRetail, mcMargin, conesPerMc, packsPerMc, shelfMargin,
  shelfProfitPerMc, savingVsSingleBox, lineTotals, formatEuro, formatPercent,
} from "../src/lib/pricing.ts";

const raw: unknown = JSON.parse(readFileSync(new URL("../src/data/price-list-2026.json", import.meta.url), "utf8"));
const list = parsePriceList(raw);
const bySku = (sku: string): Product => {
  const p = list.products.find((x) => x.sku === sku);
  if (!p) throw new Error(sku);
  return p;
};

test("pricing: 050-0023 Beispiel aus dem Bauauftrag", () => {
  const p = bySku("050-0023");
  assert.equal(mcPrice(p), 348.8);
  assert.equal(mcRetail(p), 579.2);
  assert.equal(conesPerMc(p), 3072);
  assert.equal(mcMargin(p), 230.4);
  assert.equal(packsPerMc(p), 1024);
});

test("pricing: Regalmargen aus Falks Beispielen", () => {
  assert.equal(formatPercent(shelfMargin(bySku("050-0023"))), "73 %");
  assert.equal(formatPercent(shelfMargin(bySku("050-0046"))), "65 %");
  assert.equal(formatPercent(shelfMargin(bySku("060-0143"))), "62 %");
});

test("pricing: fehlende Werte bleiben null und werden nie 0", () => {
  // Every article on the board has these values; a gap in a future list must still show as "tbc".
  const p: Product = { ...bySku("050-0024"), packsPerBox: null, shelfPrice: null };
  assert.equal(conesPerMc(p), null);
  assert.equal(shelfMargin(p), null);
  assert.equal(shelfProfitPerMc(p), null);
  assert.equal(savingVsSingleBox(p), null);
  assert.equal(formatEuro(null), "tbc");
});

test("pricing: Gewinn pro MC zum Regalpreis", () => {
  // 1.49 / 1.19 * 1024 packs = 1282.15 net, minus 348.80
  assert.equal(shelfProfitPerMc(bySku("050-0023")), 933.35);
});

test("pricing: Ersparnis gegenueber Einzelbox, wenn Listenpreis bekannt", () => {
  const p = { ...bySku("050-0023"), singleBoxPrice: 12.4 };
  assert.equal(savingVsSingleBox(p), 48);
});

test("pricing: Zeilensumme mal ganze MC", () => {
  const t = lineTotals(bySku("050-0023"), 3);
  assert.deepEqual(t, { mc: 3, price: 1046.4, retail: 1737.6, margin: 691.2, cones: 9216 });
});

test("catalog: Datei ist gueltig, Artikelnummern eindeutig", () => {
  assert.equal(list.products.length, 55);
  assert.ok(list.products.every((p) => p.packsPerBox !== null && p.shelfPrice !== null));
  assert.equal(new Set(list.products.map((p) => p.sku)).size, list.products.length);
});

test("catalog: kaputte Datei bricht ab", () => {
  assert.throws(() => parsePriceList({ currency: "EUR", vatRate: 0.19, priceListYear: 2026, products: [{ sku: "x" }] }));
  assert.throws(() => parsePriceList({ currency: "USD", vatRate: 0.19, priceListYear: 2026, products: [] }));
  const dup = list.products[0];
  assert.throws(() => parsePriceList({ currency: "EUR", vatRate: 0.19, priceListYear: 2026, products: [dup, dup] }), /duplicate/);
  assert.throws(() => parsePriceList({ currency: "EUR", vatRate: 0.19, priceListYear: 2026, products: [{ ...dup, wholesalePerBox: 0 }] }));
});
