import type { Metadata } from "next";
import { isRequestBrand, REQUEST_BRANDS } from "@/lib/request";
import { RequestForm } from "./RequestForm";

export const metadata: Metadata = { title: "Price list request · MyCones" };

export default async function PriceListRequestPage({ searchParams }: { searchParams: Promise<{ brand?: string }> }) {
  const { brand } = await searchParams;
  const initial = isRequestBrand(brand) ? brand : "raw";
  const label = REQUEST_BRANDS.find((b) => b.key === initial)?.label ?? "RAW";
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold">Request the {label} price list</h1>
      <p className="mt-2 text-black/70">RAW and Hybrid are sold on request. Leave your business details and we send you the current list.</p>
      <RequestForm key={initial} initialBrand={initial} />
    </div>
  );
}
