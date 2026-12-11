import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePriceListRequest } from "../src/lib/request.ts";

const good = { brand: "raw", company: "Shop BV", contactName: "Jan", email: "jan@example.nl", country: "NL", message: "", ageConfirmed: true };

test("request: gueltige Preislisten-Anfrage", () => {
  assert.equal(validatePriceListRequest(good).ok, true);
  assert.equal(validatePriceListRequest({ ...good, brand: "hybrid" }).ok, true);
});

test("request: Marke nur RAW oder Hybrid, 18+ Pflicht", () => {
  for (const bad of [{ brand: "toc" }, { brand: "RAW " }, { ageConfirmed: false }, { country: "US" }, { email: "x" }]) {
    assert.equal(validatePriceListRequest({ ...good, ...bad }).ok, false, JSON.stringify(bad));
  }
});
