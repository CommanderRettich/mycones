"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useHydrated } from "@/hooks/useHydrated";
import { BULK_URL } from "@/lib/site";

const nav = [
  { href: "/#configurator", label: "Configurator" },
  { href: "/#margins", label: "Margins" },
  { href: "/range", label: "Range" },
];

export function Header() {
  const hydrated = useHydrated();
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.mc, 0));
  const shown = hydrated ? count : 0;

  return (
    <header className="sticky top-0 z-40 bg-ink text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="font-display text-xl font-extrabold tracking-tight">
          my<span className="text-cherry">cones</span>
        </Link>
        <nav aria-label="Main" className="order-3 flex w-full flex-wrap gap-x-5 gap-y-1 text-sm sm:order-none sm:w-auto">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="text-white/80 hover:text-white">
              {n.label}
            </Link>
          ))}
          <a href={BULK_URL} className="text-white/80 hover:text-white" rel="noopener">
            Bulk ↗
          </a>
        </nav>
        <Link
          href="/cart"
          className="ml-auto inline-flex items-center gap-2 rounded-full bg-cherry px-4 py-2 text-sm font-semibold hover:bg-cherry-dark"
          aria-label={`Cart, ${shown} mastercartons`}
        >
          <ShoppingCart className="size-4" aria-hidden />
          <span>Cart</span>
          <span className="rounded-full bg-white px-2 text-xs font-bold text-cherry tabular-nums">{shown}</span>
        </Link>
      </div>
    </header>
  );
}
