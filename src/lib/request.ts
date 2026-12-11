/** Validation for the RAW and Hybrid price list request. Pure module. */
import { boundedText, isCountryCode, tooLongMessage, type CountryCode } from "./checkout.ts";

export const REQUEST_BRANDS = [
  { key: "raw", label: "RAW" },
  { key: "hybrid", label: "Hybrid" },
] as const;
export type RequestBrand = (typeof REQUEST_BRANDS)[number]["key"];

export function isRequestBrand(v: unknown): v is RequestBrand {
  return REQUEST_BRANDS.some((b) => b.key === v);
}

export interface PriceListRequest {
  brand: RequestBrand;
  company: string;
  contactName: string;
  email: string;
  country: CountryCode;
  message: string;
}

export type RequestErrors = Partial<Record<keyof PriceListRequest | "ageConfirmed", string>>;
export type RequestResult = { ok: true; request: PriceListRequest } | { ok: false; errors: RequestErrors };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Product topics from the range page that are sold on request; they prefill the message. */
export const REQUEST_TOPICS = {
  "filling-devices": "Filling devices",
  tubes: "Tubes",
  accessories: "Grinders and rolling trays",
} as const;
export type RequestTopic = keyof typeof REQUEST_TOPICS;

export function isRequestTopic(v: unknown): v is RequestTopic {
  return typeof v === "string" && Object.hasOwn(REQUEST_TOPICS, v);
}

export function topicMessage(topic: RequestTopic): string {
  return `We are interested in: ${REQUEST_TOPICS[topic]}.`;
}

export function validatePriceListRequest(raw: unknown): RequestResult {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const errors: RequestErrors = {};
  const tooLong: RequestErrors = {};
  const take = (key: keyof PriceListRequest, max = 200): string => {
    const s = boundedText(r[key], max);
    if (s === null) tooLong[key] = tooLongMessage(max);
    return s ?? "";
  };
  const company = take("company");
  const contactName = take("contactName");
  const email = take("email", 254);
  const message = take("message", 1000);
  const brand = isRequestBrand(r.brand) ? r.brand : null;
  const country = isCountryCode(r.country) ? r.country : null;
  if (!brand) errors.brand = "Choose RAW or Hybrid.";
  if (!company) errors.company = "Company name is required.";
  if (!contactName) errors.contactName = "Contact name is required.";
  if (!EMAIL.test(email)) errors.email = "Enter a valid email address.";
  if (!country) errors.country = "Choose your country.";
  if (r.ageConfirmed !== true) errors.ageConfirmed = "Please confirm that you are 18 or older.";
  Object.assign(errors, tooLong);
  if (!brand || !country || Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, request: { brand, company, contactName, email, country, message } };
}
