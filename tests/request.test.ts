import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePriceListRequest, isRequestTopic, topicMessage } from "../src/lib/request.ts";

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

test("request: zu lange Eingabe wird mit Feldfehler abgelehnt, nicht still gekuerzt", () => {
  const r = validatePriceListRequest({ ...good, message: "x".repeat(1001) });
  assert.equal(r.ok, false);
  assert.ok(!r.ok && r.errors.message?.includes("1000"));
  assert.equal(validatePriceListRequest({ ...good, message: "x".repeat(1000) }).ok, true);
  const c = validatePriceListRequest({ ...good, company: "y".repeat(201) });
  assert.ok(!c.ok && c.errors.company?.includes("200"));
});

test("request: Thema aus der Range-Seite belegt die Nachricht vor, nur bekannte Themen", () => {
  assert.equal(isRequestTopic("tubes"), true);
  assert.equal(isRequestTopic("toString"), false);
  assert.equal(isRequestTopic("x"), false);
  assert.equal(topicMessage("filling-devices"), "We are interested in: Filling devices.");
});
