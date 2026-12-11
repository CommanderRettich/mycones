"use server";

import { knownSkus, productBySku } from "@/lib/price-list";
import { TEST_MODE } from "@/lib/site";
import {
  processOrder,
  processPriceListRequest,
  tokenFromUuid,
  type OrderActionResult,
  type RequestActionResult,
} from "@/lib/submit";

const token = () => tokenFromUuid(crypto.randomUUID());

/**
 * Checks the order again on the server with prices from the price file (the client
 * only sends article numbers and mastercarton counts). In test mode nothing is sent:
 * no email, no CRM, no payment.
 */
export async function submitOrder(input: unknown): Promise<OrderActionResult> {
  return processOrder(input, { testMode: TEST_MODE, knownSkus, productBySku, token });
}

export async function submitPriceListRequest(input: unknown): Promise<RequestActionResult> {
  return processPriceListRequest(input, { testMode: TEST_MODE, token });
}
