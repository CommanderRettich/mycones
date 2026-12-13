/**
 * Conversion tracking stub. Pushes events to window.dataLayer if a tag manager is
 * installed later; does nothing otherwise. Never pass personal data here.
 */
export type TrackEvent = "add_to_cart" | "begin_checkout" | "order_request" | "price_list_request";

export interface TrackParams {
  sku?: string;
  mc?: number;
  value?: number;
  brand?: string;
}

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function track(event: TrackEvent, params: TrackParams = {}): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event, ...params });
}
