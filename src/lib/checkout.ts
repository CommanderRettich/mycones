/**
 * Order validation for the B2B checkout. Runs in the browser for feedback and again
 * in the server action before anything happens. Pure module, tested with node --test.
 */

export const COUNTRIES = [
  { code: "DE", name: "Germany" },
  { code: "AT", name: "Austria" },
  { code: "CH", name: "Switzerland" },
  { code: "NL", name: "Netherlands" },
  { code: "BE", name: "Belgium" },
  { code: "LU", name: "Luxembourg" },
] as const;
export type CountryCode = (typeof COUNTRIES)[number]["code"];

export const MAX_MC_PER_LINE = 99;
export const MAX_LINES = 60;

const VAT_PATTERNS: Record<CountryCode, RegExp> = {
  DE: /^DE\d{9}$/,
  AT: /^ATU\d{8}$/,
  CH: /^CHE\d{9}(MWST|TVA|IVA)?$/,
  NL: /^NL\d{9}B\d{2}$/,
  BE: /^BE[01]\d{9}$/,
  LU: /^LU\d{8}$/,
};

export function normaliseVatId(v: string): string {
  return v.toUpperCase().replace(/[\s.\-]/g, "");
}

/** Format check only. It does not prove the number is registered (no VIES lookup). */
export function isVatIdFormatValid(vatId: string, country: CountryCode): boolean {
  return VAT_PATTERNS[country].test(normaliseVatId(vatId));
}

export function isCountryCode(v: unknown): v is CountryCode {
  return COUNTRIES.some((c) => c.code === v);
}

export interface OrderLine {
  sku: string;
  mc: number;
}

export interface Order {
  company: string;
  contactName: string;
  email: string;
  phone: string;
  street: string;
  postcode: string;
  city: string;
  country: CountryCode;
  vatId: string;
  notes: string;
  ageConfirmed: true;
  lines: OrderLine[];
}

export type OrderField = keyof Order;
export type OrderErrors = Partial<Record<OrderField, string>>;
export type OrderResult = { ok: true; order: Order } | { ok: false; errors: OrderErrors };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Trimmed text, or null when it is longer than max (rejected with a field error, never cut silently). */
export function boundedText(v: unknown, max = 200): string | null {
  const s = typeof v === "string" ? v.trim() : "";
  return s.length > max ? null : s;
}

export function tooLongMessage(max: number): string {
  return `Use at most ${max} characters.`;
}

/** Whole mastercartons only: an integer from 1 to MAX_MC_PER_LINE. */
export function isValidMcQuantity(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= MAX_MC_PER_LINE;
}

export function validateLines(raw: unknown, knownSkus: ReadonlySet<string>): OrderLine[] | string {
  if (!Array.isArray(raw) || raw.length === 0) return "Your cart is empty.";
  if (raw.length > MAX_LINES) return "Too many lines in one order.";
  const lines: OrderLine[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item !== "object" || item === null) return "Invalid cart line.";
    const sku: unknown = (item as { sku?: unknown }).sku;
    const mc: unknown = (item as { mc?: unknown }).mc;
    if (typeof sku !== "string" || !knownSkus.has(sku)) return "Your cart contains an unknown article.";
    if (seen.has(sku)) return "Your cart contains the same article twice.";
    if (!isValidMcQuantity(mc)) return `Master cartons must be whole numbers from 1 to ${MAX_MC_PER_LINE}.`;
    seen.add(sku);
    lines.push({ sku, mc });
  }
  return lines;
}

export function validateOrder(raw: unknown, knownSkus: ReadonlySet<string>): OrderResult {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const errors: OrderErrors = {};
  const tooLong: OrderErrors = {};
  const take = (key: OrderField, max = 200): string => {
    const s = boundedText(r[key], max);
    if (s === null) tooLong[key] = tooLongMessage(max);
    return s ?? "";
  };
  const company = take("company");
  const contactName = take("contactName");
  const email = take("email", 254);
  const phone = take("phone", 40);
  const street = take("street");
  const postcode = take("postcode", 12);
  const city = take("city");
  const notes = take("notes", 1000);
  const vatRaw = take("vatId", 30);

  if (!company) errors.company = "Company name is required.";
  if (!contactName) errors.contactName = "Contact name is required.";
  if (!EMAIL.test(email)) errors.email = "Enter a valid email address.";
  if (!street) errors.street = "Street is required.";
  if (!postcode) errors.postcode = "Postcode is required.";
  if (!city) errors.city = "City is required.";

  const country = isCountryCode(r.country) ? r.country : null;
  if (!country) errors.country = "Choose a delivery country.";

  if (!vatRaw) errors.vatId = "VAT ID is required for trade orders.";
  else if (country && !isVatIdFormatValid(vatRaw, country)) {
    errors.vatId = `This does not look like a ${country} VAT ID.`;
  }

  if (r.ageConfirmed !== true) errors.ageConfirmed = "Please confirm that you are 18 or older.";
  Object.assign(errors, tooLong);

  const lines = validateLines(r.lines, knownSkus);
  if (typeof lines === "string") errors.lines = lines;

  if (Object.keys(errors).length > 0 || !country || typeof lines === "string") {
    return { ok: false, errors };
  }
  return {
    ok: true,
    order: {
      company,
      contactName,
      email,
      phone,
      street,
      postcode,
      city,
      country,
      vatId: normaliseVatId(vatRaw),
      notes,
      ageConfirmed: true,
      lines,
    },
  };
}
