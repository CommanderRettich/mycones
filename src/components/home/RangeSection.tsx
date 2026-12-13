import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import bulk from "../../../public/images/bulk-box.jpg";
import packs from "../../../public/images/original-cones-packs.jpg";
import coloured from "../../../public/images/coloured-cones.jpg";
import { BULK_URL } from "@/lib/site";

interface Card {
  title: string;
  text: string;
  href: string;
  img: StaticImageData;
  alt: string;
  external?: boolean;
}

const CARDS: Card[] = [
  { title: "Bulk boxes →", text: "36 to 1,000 cones per box, at Custom Cones", href: BULK_URL, img: bulk, alt: "Bulk box of pre-rolled cones", external: true },
  { title: "Retail packs & displays", text: "Paperpacks, blisters, slideboxes", href: "/#build", img: packs, alt: "The Original Cones retail packs" },
  { title: "Coloured Cones", text: "Blue Breeze, Green Glow, Pink Blush", href: "/?paper=coloured#build", img: coloured, alt: "Coloured cones in blue, green and pink" },
];

export function RangeSection({ heading = "h2" }: { heading?: "h1" | "h2" }) {
  const H = heading;
  return (
    <section id="range" className="scroll-mt-20 bg-mist px-4 py-[72px] sm:px-6">
      <div className="mx-auto max-w-[1240px]">
        <H className="mb-6 font-display text-3xl font-extrabold sm:text-[40px]">Shop the range</H>
        <ul className="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(260px,1fr))]">
          {CARDS.map((c) => {
            const inner = (
              <>
                <Image src={c.img} alt={c.alt} sizes="(min-width: 1024px) 300px, 90vw" className="aspect-[4/3] w-full object-cover" />
                <span className="block p-5">
                  <span className="block font-display text-xl font-extrabold">{c.title}</span>
                  <span className="mt-1 block text-[15px] text-[#555]">{c.text}</span>
                </span>
              </>
            );
            const cls = "block h-full overflow-hidden rounded-[20px] bg-white transition-shadow hover:shadow-lg";
            return (
              <li key={c.title}>
                {c.external ? (
                  <a href={c.href} rel="noopener" className={cls}>{inner}</a>
                ) : (
                  <Link href={c.href} className={cls}>{inner}</Link>
                )}
              </li>
            );
          })}
          <li>
            <a href={BULK_URL} rel="noopener" className="flex h-full flex-col justify-end rounded-[20px] bg-ink p-7 text-white">
              <span className="font-display text-2xl font-extrabold">Your logo on the filter?</span>
              <span className="mt-3 font-bold text-blush">Go to Custom Cones →</span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
