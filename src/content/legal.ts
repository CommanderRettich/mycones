/**
 * Operator data for the imprint and the privacy policy, kept in one place.
 *
 * Values in square brackets are visible placeholders. They are still missing and
 * come from the operator. Replace them here, nowhere else.
 *
 * When order and price-list requests start sending mail or writing to a CRM
 * (TEST_MODE off), the privacy policy section "Order and price-list requests"
 * has to name that provider.
 */

export const OPERATOR = {
  name: "Vandenberg Special Products B.V.",
  street: "[STRASSE UND HAUSNUMMER]",
  postcode: "[POSTLEITZAHL]",
  city: "[ORT]",
  country: "The Netherlands",
  kvk: "[KVK-NUMMER]",
  vat: "[BTW-NUMMER]",
  directors: "[VERTRETUNGSBERECHTIGTE]",
  phone: "[TELEFON]",
  email: "[E-MAIL]",
} as const;

export const SUPERVISORY_AUTHORITY = {
  name: "Autoriteit Persoonsgegevens",
  address: ["Postbus 93374", "2509 AJ Den Haag", "The Netherlands"],
  url: "https://autoriteitpersoonsgegevens.nl",
} as const;

export const HOSTING = {
  name: "Vercel Inc.",
  country: "United States",
  privacyUrl: "https://vercel.com/legal/privacy-policy",
} as const;

/** Date shown under both legal pages. */
export const LEGAL_UPDATED = "December 2026";
