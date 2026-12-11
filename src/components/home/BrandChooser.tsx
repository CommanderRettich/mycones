import Image from "next/image";
import Link from "next/link";
import { BULK_URL } from "@/lib/site";

const brands = [
  {
    key: "toc",
    name: "The Original Cones",
    logo: "/logos/the-original-cones.png",
    text: "Configure mastercartons from the 2026 consumer line and see your margin per pack.",
    href: "/#configurator",
    cta: "Open configurator",
    primary: true,
  },
  {
    key: "raw",
    name: "RAW",
    logo: "/logos/raw-classic.png",
    text: "Retail packs for shops. Price list on request.",
    href: "/price-list-request?brand=raw",
    cta: "Request price list",
    primary: false,
  },
  {
    key: "hybrid",
    name: "Hybrid",
    logo: null,
    text: "Retail packs for shops. Price list on request.",
    href: "/price-list-request?brand=hybrid",
    cta: "Request price list",
    primary: false,
  },
] as const;

export function BrandChooser() {
  return (
    <section className="bg-ink text-white">
      <div className="mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-6 sm:pt-16">
        <p className="text-sm font-semibold uppercase tracking-widest text-cherry">Trade only · sold by the mastercarton</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">
          Stock the cones your customers ask for.
        </h1>
        <p className="mt-4 max-w-2xl text-white/75">
          Distribution of The Original Cones, RAW and Hybrid for shops in Germany, Austria, Switzerland and Benelux.
          Choose a brand to start.
        </p>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {brands.map((b) => (
            <Link
              key={b.key}
              href={b.href}
              className={`group flex flex-col rounded-2xl p-6 transition-colors ${
                b.primary ? "bg-cherry hover:bg-cherry-dark" : "bg-white/5 ring-1 ring-white/15 hover:bg-white/10"
              }`}
            >
              <div className="flex h-14 items-center">
                {b.logo ? (
                  <Image src={b.logo} alt={b.name} width={160} height={56} className="h-12 w-auto rounded bg-white object-contain p-1" />
                ) : (
                  <span className="font-display text-3xl font-extrabold">{b.name}</span>
                )}
              </div>
              <h2 className="mt-4 text-xl font-bold">{b.name}</h2>
              <p className="mt-1 flex-1 text-sm text-white/80">{b.text}</p>
              <span className="mt-5 text-sm font-semibold underline-offset-4 group-hover:underline">{b.cta} →</span>
            </Link>
          ))}
        </div>
        <p className="mt-6 text-sm text-white/70">
          Looking for bulk cones or your own branding? That is{" "}
          <a href={BULK_URL} className="font-semibold text-white underline underline-offset-4" rel="noopener">
            custom-cones.com
          </a>
          .
        </p>
      </div>
    </section>
  );
}
