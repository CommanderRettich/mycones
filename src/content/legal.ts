/**
 * Operator data for the imprint and the privacy policy, kept in one place.
 * Change it here, nowhere else.
 *
 * Operator is WeTrack GmbH for now (Falk, 13.12.2026), same data as the
 * imprint of cones.life. The VAT ID is still pending; replace `vatId` once
 * it has been issued.
 *
 * When order and price-list requests start sending mail or writing to a CRM
 * (TEST_MODE off), the privacy policy section "Order and price-list requests"
 * has to name that provider.
 */

export const OPERATOR = {
  name: "WeTrack GmbH",
  street: "Schmelztalstraße 2a",
  postcode: "53604",
  city: "Bad Honnef",
  country: "Germany",
  managingDirector: "Falk Patrick Altenhöfer",
  registerCourt: "Amtsgericht Stuttgart",
  registerNumber: "HRB 752298",
  vatId: "VAT ID pending",
  contentResponsible: "Falk Patrick Altenhöfer",
  phone: "+49 1782469278",
  email: "info@cannabis-arzt.de",
} as const;

export const SUPERVISORY_AUTHORITY = {
  name: "Landesbeauftragte für Datenschutz und Informationsfreiheit Nordrhein-Westfalen (LDI NRW)",
  address: ["Postfach 20 04 44", "40102 Düsseldorf", "Germany"],
  url: "https://www.ldi.nrw.de",
} as const;

export const HOSTING = {
  name: "Vercel Inc.",
  country: "United States",
  privacyUrl: "https://vercel.com/legal/privacy-policy",
} as const;

/** Date shown under both legal pages. */
export const LEGAL_UPDATED = "December 2026";
