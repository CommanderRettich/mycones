/** Site-wide settings. Pure module. */

/**
 * Test mode: orders and forms are validated but nothing is sent anywhere
 * (no email, no CRM, no payment). Switch off only on Max's word, together with
 * a real mail and CRM connection.
 */
export const TEST_MODE = true;

export const CONTACT_EMAILS = ["sales@mountainhigh.nl", "falk@mountainhigh.nl"] as const;

export const SISTER_SITES = [
  { href: "https://custom-cones.com", label: "custom-cones.com", purpose: "Bulk and custom branding" },
  { href: "https://mycones.com", label: "mycones.com", purpose: "Retail packs for shops" },
  { href: "https://cones.life", label: "cones.life", purpose: "Find a store" },
  { href: "https://mountainhigh.club", label: "mountainhigh.club", purpose: "Partnerships" },
] as const;

export const BULK_URL = "https://custom-cones.com";
