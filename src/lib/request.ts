/** Validation for the RAW and Hybrid price list request. Pure module. */
import { isCountryCode, type CountryCode } from "./checkout.ts";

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
const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function validatePriceListRequest(raw: unknown): RequestResult {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const errors: RequestErrors = {};
  const company = str(r.company);
  const contactName = str(r.contactName);
  const email = str(r.email, 254);
  const message = str(r.message, 1000);
  const brand = isRequestBrand(r.brand) ? r.brand : null;
  const country = isCountryCode(r.country) ? r.country : null;
  if (!brand) errors.brand = "Choose RAW or Hybrid.";
  if (!company) errors.company = "Company name is required.";
  if (!contactName) errors.contactName = "Contact name is required.";
  if (!EMAIL.test(email)) errors.email = "Enter a valid email address.";
  if (!country) errors.country = "Choose your country.";
  if (r.ageConfirmed !== true) errors.ageConfirmed = "Please confirm that you are 18 or older.";
  if (!brand || !country || Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, request: { brand, company, contactName, email, country, message } };
}
