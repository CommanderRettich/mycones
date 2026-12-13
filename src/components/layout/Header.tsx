"use client";

import Link from "next/link";
import { useCart } from "@/hooks/useCart";
import { useHydrated } from "@/hooks/useHydrated";
import { BULK_URL } from "@/lib/site";

const nav = [
  { href: "/#build", label: "Build your order" },
  { href: "/#all", label: "All products" },
  { href: "/#range", label: "Range" },
];

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display text-2xl font-extrabold ${className}`}>
      my<span className="ml-0.5 rounded-md bg-cherry px-1.5 text-white">cones</span>
    </span>
  );
}

export function Header() {
  const hydrated = useHydrated();
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.mc, 0));
  const shown = hydrated ? count : 0;

  return (
    <header className="relative z-40 border-b lg:sticky lg:top-0 border-[#eee] bg-white px-4 py-4 sm:px-6">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4">
        <Link href="/" aria-label="MyCones, home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px]">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-black">
              {n.label}
            </Link>
          ))}
          <a href={BULK_URL} rel="noopener" className="hover:text-black">
            Custom branding
          </a>
          <Link
            href="/cart"
            className="rounded-full bg-ink px-[18px] py-3 font-semibold text-white hover:bg-black"
            aria-label={`Cart, ${shown} master cartons`}
          >
            Cart ({shown})
          </Link>
        </nav>
      </div>
    </header>
  );
}
