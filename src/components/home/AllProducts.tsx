import { products } from "@/lib/price-list";
import { PAPER_SHORT, PACK_TYPE_LABELS } from "@/lib/catalog";
import { formatEuro, formatInt, formatPercent, mcPrice, packsPerMc, shelfMargin, shelfProfitPerMc } from "@/lib/pricing";

const th = "px-3.5 py-[11px] text-left font-semibold whitespace-nowrap";
const td = "px-3.5 py-[11px] whitespace-nowrap";

export function AllProducts() {
  return (
    <section id="all" className="scroll-mt-20 px-4 pb-[72px] sm:px-6">
      <div className="mx-auto max-w-[1240px]">
        <h2 className="mb-2 font-display text-3xl font-extrabold sm:text-[40px]">All The Original Cones® products</h2>
        <p className="mb-6 max-w-[820px] text-[15px] leading-relaxed text-[#555]">
          Price per master carton excl. VAT. Shelf price is our recommendation per pack incl. 19 % VAT, based on typical
          German shop prices. Margin is your gross margin at that shelf price.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-[#e5e5e5]" tabIndex={0} role="region" aria-label="All products, scrolls sideways">
          <table className="w-full min-w-[1000px] text-sm">
            <thead className="bg-mist">
              <tr>
                <th scope="col" className={th}>Art.</th>
                <th scope="col" className={th}>Product</th>
                <th scope="col" className={th}>Paper</th>
                <th scope="col" className={th}>Pack</th>
                <th scope="col" className={`${th} text-right`}>Packs per MC</th>
                <th scope="col" className={`${th} text-right`}>Price per MC</th>
                <th scope="col" className={`${th} text-right`}>Shelf price</th>
                <th scope="col" className={`${th} text-right`}>Margin</th>
                <th scope="col" className={`${th} text-right`}>Profit per MC</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.sku} className="border-t border-[#eee]">
                  <td className={`${td} text-[#555]`}>{p.sku}</td>
                  <th scope="row" className={`${td} text-left font-semibold`}>
                    {p.name}
                    {p.colour && !p.name.includes(p.colour) ? `, ${p.colour}` : ""}
                  </th>
                  <td className={td}>{PAPER_SHORT[p.paper]}</td>
                  <td className={td}>{PACK_TYPE_LABELS[p.packType]}, {p.conesPerPack ?? "tbc"} cones</td>
                  <td className={`${td} text-right tabular-nums`}>{formatInt(packsPerMc(p))}</td>
                  <td className={`${td} text-right font-semibold tabular-nums`}>{formatEuro(mcPrice(p))}</td>
                  <td className={`${td} text-right tabular-nums`}>{formatEuro(p.shelfPrice)}</td>
                  <td className={`${td} text-right tabular-nums text-leaf`}>{formatPercent(shelfMargin(p))}</td>
                  <td className={`${td} text-right tabular-nums`}>{formatEuro(shelfProfitPerMc(p))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
