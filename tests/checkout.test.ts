import { test } from "node:test";
import assert from "node:assert/strict";
import { validateOrder, isVatIdFormatValid, validateLines, MAX_MC_PER_LINE } from "../src/lib/checkout.ts";

const skus = new Set(["050-0023", "050-0046"]);
const good = {
  company: "Headshop Muster GmbH",
  contactName: "Erika Muster",
  email: "einkauf@example.com",
  phone: "",
  street: "Hauptstr. 1",
  postcode: "10115",
  city: "Berlin",
  country: "DE",
  vatId: "DE 123 456 789",
  notes: "",
  ageConfirmed: true,
  lines: [{ sku: "050-0023", mc: 2 }],
};

test("checkout: gueltige Bestellung geht durch, USt-ID normalisiert", () => {
  const r = validateOrder(good, skus);
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.order.vatId, "DE123456789");
});

test("checkout: USt-ID fehlt oder Format passt nicht zum Land", () => {
  for (const vatId of ["", "DE12345678", "ATU12345678", "123456789"]) {
    const r = validateOrder({ ...good, vatId }, skus);
    assert.equal(r.ok, false, vatId);
    if (!r.ok) assert.ok(r.errors.vatId, vatId);
  }
});

test("checkout: USt-ID-Formate aller Lieferlaender (Positivliste)", () => {
  const ok: [string, "DE" | "AT" | "CH" | "NL" | "BE" | "LU"][] = [
    ["DE123456789", "DE"], ["ATU12345678", "AT"], ["CHE-123.456.789 MWST", "CH"], ["CHE123456789", "CH"],
    ["NL123456789B01", "NL"], ["BE0123456789", "BE"], ["LU12345678", "LU"],
  ];
  for (const [v, c] of ok) assert.equal(isVatIdFormatValid(v, c), true, v);
  const bad: [string, "DE" | "AT" | "CH" | "NL" | "BE" | "LU"][] = [
    ["NL123456789", "NL"], ["BE2123456789", "BE"], ["CHE12345678", "CH"], ["DE123456789", "AT"], ["LU123456789", "LU"],
  ];
  for (const [v, c] of bad) assert.equal(isVatIdFormatValid(v, c), false, v);
});

test("checkout: ohne 18+-Bestaetigung keine Bestellung", () => {
  for (const ageConfirmed of [false, "true", undefined]) {
    const r = validateOrder({ ...good, ageConfirmed }, skus);
    assert.equal(r.ok, false);
    if (!r.ok) assert.ok(r.errors.ageConfirmed);
  }
});

test("checkout: nur ganze Mastercartons, nur bekannte Artikel", () => {
  for (const mc of [0, -1, 1.5, "2", MAX_MC_PER_LINE + 1, Number.NaN]) {
    assert.equal(typeof validateLines([{ sku: "050-0023", mc }], skus), "string", String(mc));
  }
  assert.equal(typeof validateLines([{ sku: "999-9999", mc: 1 }], skus), "string");
  assert.equal(typeof validateLines([], skus), "string");
  assert.equal(typeof validateLines([{ sku: "050-0023", mc: 1 }, { sku: "050-0023", mc: 1 }], skus), "string");
  assert.deepEqual(validateLines([{ sku: "050-0023", mc: 1 }, { sku: "050-0046", mc: MAX_MC_PER_LINE }], skus), [
    { sku: "050-0023", mc: 1 }, { sku: "050-0046", mc: MAX_MC_PER_LINE },
  ]);
});

test("checkout: Land ausserhalb DACH und Benelux wird abgewiesen", () => {
  const r = validateOrder({ ...good, country: "FR", vatId: "FR12345678901" }, skus);
  assert.equal(r.ok, false);
  if (!r.ok) assert.ok(r.errors.country);
});

test("checkout: Pflichtfelder und E-Mail", () => {
  const r = validateOrder({ ...good, company: " ", email: "kein-at" }, skus);
  assert.equal(r.ok, false);
  if (!r.ok) {
    assert.ok(r.errors.company);
    assert.ok(r.errors.email);
  }
  assert.equal(validateOrder(null, skus).ok, false);
});

test("checkout: zu lange Felder werden abgelehnt, nicht still gekuerzt", () => {
  const r = validateOrder({ ...good, notes: "n".repeat(1001), city: "c".repeat(201) }, skus);
  assert.equal(r.ok, false);
  if (!r.ok) {
    assert.match(r.errors.notes ?? "", /1000/);
    assert.match(r.errors.city ?? "", /200/);
  }
  assert.equal(validateOrder({ ...good, notes: "n".repeat(1000) }, skus).ok, true);
});
