/**
 * Server-side decision for orders and price-list requests. Pure module: the action
 * passes in the price lookup, the test-mode flag and the reference generator, so
 * both modes are testable without a server.
 */
import type { Product } from "./catalog";
import { validateOrder, type OrderErrors } from "./checkout.ts";
import { lineTotals } from "./pricing.ts";
import { validatePriceListRequest, type RequestErrors } from "./request.ts";

export type OrderActionResult =
  | { ok: true; testMode: boolean; reference: string; totalNet: number; mc: number }
  | { ok: false; errors: OrderErrors };

export type RequestActionResult = { ok: true; testMode: boolean; reference: string } | { ok: false; errors: RequestErrors };

export interface SubmitContext {
  testMode: boolean;
  knownSkus: ReadonlySet<string>;
  productBySku: (sku: string) => Product | undefined;
  /** Returns an unguessable token of A-Z and 0-9. */
  token: () => string;
}

export const ORDER_CLOSED = "Ordering is not available yet. Please contact sales.";
export const REQUEST_CLOSED = "Requests are not available yet. Please contact sales.";

/** Reference token from a UUID: 12 hex characters, upper case, no dashes. */
export function tokenFromUuid(uuid: string): string {
  return uuid.replace(/-/g, "").slice(0, 12).toUpperCase();
}

export function processOrder(input: unknown, ctx: SubmitContext): OrderActionResult {
  const result = validateOrder(input, ctx.knownSkus);
  if (!result.ok) return { ok: false, errors: result.errors };
  let totalCents = 0;
  let mc = 0;
  for (const line of result.order.lines) {
    const product = ctx.productBySku(line.sku);
    if (!product) return { ok: false, errors: { lines: "Your cart contains an unknown article." } };
    totalCents += Math.round(lineTotals(product, line.mc).price * 100);
    mc += line.mc;
  }
  // Mail to CONTACT_EMAILS and CRM hand-off are open (see MAX-7449). Refuse rather than pretend.
  if (!ctx.testMode) return { ok: false, errors: { lines: ORDER_CLOSED } };
  return { ok: true, testMode: true, reference: `TEST-ORDER-${ctx.token()}`, totalNet: totalCents / 100, mc };
}

export function processPriceListRequest(input: unknown, ctx: Pick<SubmitContext, "testMode" | "token">): RequestActionResult {
  const result = validatePriceListRequest(input);
  if (!result.ok) return { ok: false, errors: result.errors };
  if (!ctx.testMode) return { ok: false, errors: { message: REQUEST_CLOSED } };
  return { ok: true, testMode: true, reference: `TEST-REQUEST-${ctx.token()}` };
}
