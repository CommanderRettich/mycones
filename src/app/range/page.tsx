import type { Metadata } from "next";
import Link from "next/link";
import { BULK_URL } from "@/lib/site";

export const metadata: Metadata = { title: "Range · MyCones" };

const RANGE = [
  { title: "Retail packs", text: "Pre-rolled cones in conical packs, blisters and slideboxes. Ready for the shelf.", href: "/#configurator", cta: "Configure" },
  { title: "Coloured cones", text: "Pink Blush, Blue Breeze and Green Glow.", href: "/?paper=coloured#configurator", cta: "Configure" },
  { title: "Bulk and custom branding", text: "Cones in bulk or with your own print.", href: BULK_URL, cta: "custom-cones.com ↗", external: true },
  { title: "Filling devices", text: "Machines to fill pre-rolled cones.", href: "/price-list-request", cta: "On request" },
  { title: "Tubes", text: "Doob tubes for single cones.", href: "/price-list-request", cta: "On request" },
  { title: "Grinders and rolling trays", text: "Accessories for the counter.", href: "/price-list-request", cta: "On request" },
] as const;

export default function RangePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold">Range</h1>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {RANGE.map((r) => (
          <li key={r.title} className="flex flex-col rounded-2xl p-6 ring-1 ring-black/10">
            <h2 className="text-xl font-bold">{r.title}</h2>
            <p className="mt-2 flex-1 text-black/70">{r.text}</p>
            {"external" in r ? (
              <a href={r.href} target="_blank" rel="noopener noreferrer" className="mt-4 font-semibold text-cherry">{r.cta}</a>
            ) : (
              <Link href={r.href} className="mt-4 font-semibold text-cherry">{r.cta}</Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
