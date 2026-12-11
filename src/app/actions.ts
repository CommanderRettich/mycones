"use server";

import { validateOrder, type OrderErrors } from "@/lib/checkout";
import { validatePriceListRequest, type RequestErrors } from "@/lib/request";
import { knownSkus, productBySku } from "@/lib/price-list";
import { lineTotals } from "@/lib/pricing";
import { TEST_MODE } from "@/lib/site";

export type OrderActionResult =
  | { ok: true; testMode: boolean; reference: string; totalNet: number; mc: number }
  | { ok: false; errors: OrderErrors };

export type RequestActionResult = { ok: true; testMode: boolean; reference: string } | { ok: false; errors: RequestErrors };

function reference(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}

/**
 * Checks the order again on the server with prices from the price file (the client
 * only sends article numbers and mastercarton counts). In test mode nothing is sent:
 * no email, no CRM, no payment.
 */
export async function submitOrder(input: unknown): Promise<OrderActionResult> {
  const result = validateOrder(input, knownSkus);
  if (!result.ok) return { ok: false, errors: result.errors };
  let totalCents = 0;
  let mc = 0;
  for (const line of result.order.lines) {
    const product = productBySku(line.sku);
    if (!product) return { ok: false, errors: { lines: "Your cart contains an unknown article." } };
    totalCents += Math.round(lineTotals(product, line.mc).price * 100);
    mc += line.mc;
  }
  if (!TEST_MODE) {
    // Mail to CONTACT_EMAILS and CRM hand-off are open (see MAX-7449). Refuse rather than pretend.
    return { ok: false, errors: { lines: "Ordering is not available yet. Please contact sales." } };
  }
  return { ok: true, testMode: true, reference: reference("TEST-ORDER"), totalNet: totalCents / 100, mc };
}

export async function submitPriceListRequest(input: unknown): Promise<RequestActionResult> {
  const result = validatePriceListRequest(input);
  if (!result.ok) return { ok: false, errors: result.errors };
  if (!TEST_MODE) {
    return { ok: false, errors: { message: "Requests are not available yet. Please contact sales." } };
  }
  return { ok: true, testMode: true, reference: reference("TEST-REQUEST") };
}
