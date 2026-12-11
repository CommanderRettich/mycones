import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// vercel.live serves the preview toolbar on Vercel preview deployments.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://vercel.live`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://vercel.live https://vercel.com",
  "font-src 'self' data:",
  "connect-src 'self' https://vercel.live wss://ws-us3.pusher.com",
  "frame-src https://vercel.live",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy", value: csp },
];

// Old German routes of the previous shop. Temporary until the new structure is approved.
const oldRoutes: [string, string][] = [
  ["/warenkorb", "/cart"],
  ["/konfigurator", "/#configurator"],
  ["/shop", "/#configurator"],
  ["/kontakt", "/"],
  ["/b2b", "/"],
  ["/b2b/dashboard", "/"],
  ["/blog", "/"],
  ["/produkt/:slug", "/#margins"],
  ["/the-original-cones", "/#configurator"],
  ["/the-original-cones/colored", "/?paper=coloured#configurator"],
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return oldRoutes.map(([source, destination]) => ({ source, destination, permanent: false }));
  },
};

export default nextConfig;
