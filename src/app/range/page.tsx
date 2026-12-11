import type { Metadata } from "next";
import Link from "next/link";
import { RangeSection } from "@/components/home/RangeSection";
import { REQUEST_TOPICS, type RequestTopic } from "@/lib/request";

export const metadata: Metadata = { title: "Range · MyCones" };

const ON_REQUEST: { topic: RequestTopic; text: string }[] = [
  { topic: "filling-devices", text: "Machines to fill pre-rolled cones." },
  { topic: "tubes", text: "Doob tubes for single cones." },
  { topic: "accessories", text: "Accessories for the counter." },
];

export default function RangePage() {
  return (
    <>
      <RangeSection heading="h1" />
      <section className="px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-[1240px]">
          <h2 className="mb-6 font-display text-2xl font-extrabold">On request</h2>
          <ul className="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(260px,1fr))]">
            {ON_REQUEST.map((r) => (
              <li key={r.topic} className="flex flex-col rounded-[20px] border border-[#e5e5e5] p-6">
                <h3 className="font-display text-xl font-extrabold">{REQUEST_TOPICS[r.topic]}</h3>
                <p className="mt-1 flex-1 text-[15px] text-[#555]">{r.text}</p>
                <Link href={`/price-list-request?topic=${r.topic}`} className="mt-4 font-bold text-cherry">
                  Ask for prices →
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
