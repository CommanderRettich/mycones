import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { parsePriceList } from "../src/lib/catalog.ts";
import { lineTotals } from "../src/lib/pricing.ts";
import { processOrder, processPriceListRequest, tokenFromUuid, ORDER_CLOSED, REQUEST_CLOSED, type SubmitContext } from "../src/lib/submit.ts";

const list = parsePriceList(JSON.parse(readFileSync(new URL("../src/data/price-list-2026.json", import.meta.url), "utf8")));
const [a, b] = list.products;
const bySku = new Map(list.products.map((p) => [p.sku, p]));
const ctx = (testMode: boolean): SubmitContext => ({
  testMode,
  knownSkus: new Set(bySku.keys()),
  productBySku: (sku) => bySku.get(sku),
  token: () => tokenFromUuid(randomUUID()),
});
const order = {
  company: "Headshop Muster GmbH", contactName: "Erika Muster", email: "einkauf@example.com", phone: "",
  street: "Hauptstr. 1", postcode: "10115", city: "Berlin", country: "DE", vatId: "DE 123 456 789", notes: "", ageConfirmed: true,
  lines: [{ sku: a.sku, mc: 2 }, { sku: b.sku, mc: 1 }],
};
const request = { brand: "raw", company: "Shop BV", contactName: "Jan", email: "jan@example.nl", country: "NL", message: "", ageConfirmed: true };

test("submit: Testmodus rechnet aus der Preisdatei und vergibt eindeutige Referenzen", () => {
  const r1 = processOrder(order, ctx(true));
  const r2 = processOrder(order, ctx(true));
  assert.ok(r1.ok && r2.ok);
  const expected = Math.round(lineTotals(a, 2).price * 100) + Math.round(lineTotals(b, 1).price * 100);
  assert.equal(r1.totalNet, expected / 100);
  assert.equal(r1.mc, 3);
  assert.match(r1.reference, /^TEST-[A-Z]+-[A-Z0-9]+$/);
  assert.notEqual(r1.reference, r2.reference);
});

test("submit: ohne Testmodus wird nichts angenommen", () => {
  assert.deepEqual(processOrder(order, ctx(false)), { ok: false, errors: { lines: ORDER_CLOSED } });
  assert.deepEqual(processPriceListRequest(request, ctx(false)), { ok: false, errors: { message: REQUEST_CLOSED } });
  const ok = processPriceListRequest(request, ctx(true));
  assert.ok(ok.ok);
  assert.match(ok.reference, /^TEST-REQUEST-[A-Z0-9]{12}$/);
});

test("submit: ungueltige Eingabe wird vor dem Testmodus abgewiesen", () => {
  assert.equal(processOrder({ ...order, lines: [{ sku: "999-9999", mc: 1 }] }, ctx(true)).ok, false);
  assert.equal(processOrder({ ...order, ageConfirmed: false }, ctx(false)).ok, false);
});
