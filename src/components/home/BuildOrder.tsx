"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { Configurator } from "@/components/configurator/Configurator";
import { pillClass } from "@/components/ui/pill";

const BRANDS = [
  { id: "cones", label: "The Original Cones®" },
  { id: "raw", label: "RAW®" },
  { id: "hybrid", label: "Hybrid" },
] as const;
type BrandId = (typeof BRANDS)[number]["id"];

export function BuildOrder() {
  const [brand, setBrand] = useState<BrandId>("cones");
  const current = BRANDS.find((b) => b.id === brand) ?? BRANDS[0];

  return (
    <section id="build" className="scroll-mt-20 px-4 py-[72px] sm:px-6">
      <div className="mx-auto max-w-[1240px]">
        <h2 className="mb-2 font-display text-3xl font-extrabold sm:text-[40px]">Build your order</h2>
        <p className="mb-6 text-[17px] text-[#555]">Retail-ready packs, shipped by the master carton. The summary updates as you go.</p>
        <div className="mb-8 flex flex-wrap gap-2.5" role="group" aria-label="Brand">
          {BRANDS.map((b) => (
            <button key={b.id} type="button" aria-pressed={brand === b.id} onClick={() => setBrand(b.id)} className={pillClass(brand === b.id)}>
              {b.label}
            </button>
          ))}
        </div>
        {brand === "cones" ? (
          <Suspense fallback={<div className="min-h-[600px]" />}>
            <Configurator />
          </Suspense>
        ) : (
          <div className="max-w-[760px] rounded-3xl bg-cherry-soft p-8">
            <h3 className="mb-2.5 font-display text-[26px] font-extrabold">{current.label} for your shop</h3>
            <p className="mb-5 leading-relaxed text-[#333]">
              We are an official distribution partner for {current.label}. The full range and our shop prices come as a
              price list on request, usually the same day.
            </p>
            <Link
              href={`/price-list-request?brand=${brand}`}
              className="inline-block rounded-full bg-cherry px-6 py-[15px] font-bold text-white hover:bg-cherry-dark"
            >
              Request the {current.label} price list
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
