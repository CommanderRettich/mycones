import Image from "next/image";
import hero from "../../../public/images/original-cones-packs.jpg";

export function Hero() {
  return (
    <section className="bg-cherry px-4 py-14 text-white sm:px-6">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-10">
        <div className="min-w-0 flex-[1_1_520px]">
          <h1 className="mb-[18px] font-display text-4xl leading-[1.05] font-extrabold sm:text-[56px]">
            RAW®, Hybrid and The Original Cones®. One distributor.
          </h1>
          <p className="mb-7 max-w-[560px] text-lg leading-relaxed sm:text-[19px]">
            We distribute the brands your customers ask for to shops across Germany, Austria, Switzerland and the
            Benelux. Pick what you need, see your price and margin, order by the master carton.
          </p>
          <ul className="flex flex-wrap gap-3 text-[15px] font-semibold">
            <li className="rounded-full bg-ink px-4 py-2.5 text-white">Wholesale prices</li>
            <li className="rounded-full bg-white px-4 py-2.5 text-ink">Shipped by the master carton</li>
            <li className="rounded-full bg-white px-4 py-2.5 text-ink">Shelf price and margin per product</li>
          </ul>
        </div>
        <div className="min-w-0 flex-[1_1_360px]">
          <Image
            src={hero}
            alt="The Original Cones packs on a table"
            priority
            sizes="(min-width: 1024px) 420px, 90vw"
            className="ml-auto block aspect-[4/5] w-full max-w-[420px] rounded-3xl object-cover"
          />
        </div>
      </div>
    </section>
  );
}
