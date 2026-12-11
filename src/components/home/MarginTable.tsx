import { products } from "@/lib/price-list";
import { PACK_TYPE_LABELS, paperLabel } from "@/lib/catalog";
import { formatEuro, formatInt, formatPercent, mcPrice, packsPerMc, shelfMargin, shelfProfitPerMc } from "@/lib/pricing";

export function MarginTable() {
  return (
    <section id="margins" className="mx-auto max-w-7xl scroll-mt-24 px-4 sm:px-6">
      <h2 className="text-3xl font-extrabold">Shelf price and margin for every article</h2>
      <p className="mt-2 max-w-3xl text-sm text-black/70">
        Suggested shelf price per pack including 19 % VAT, your margin on the net shelf price and the profit per
        mastercarton when every pack sells at that price. Shelf prices are a suggestion and still under review;
        <strong> tbc</strong> marks values not yet confirmed.
      </p>
      <div className="mt-6 overflow-x-auto rounded-xl ring-1 ring-black/10" tabIndex={0} role="region" aria-label="Margin table, scrolls sideways">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-ink text-xs uppercase tracking-wider text-white">
            <tr>
              <th scope="col" className="px-3 py-3">Article</th>
              <th scope="col" className="px-3 py-3">Paper</th>
              <th scope="col" className="px-3 py-3">Pack type</th>
              <th scope="col" className="px-3 py-3 text-right">Packs / MC</th>
              <th scope="col" className="px-3 py-3 text-right">Price / MC</th>
              <th scope="col" className="px-3 py-3 text-right">Shelf price / pack</th>
              <th scope="col" className="px-3 py-3 text-right">Margin</th>
              <th scope="col" className="px-3 py-3 text-right">Profit / MC</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.sku} className="border-t border-black/5 odd:bg-black/[0.02]">
                <th scope="row" className="px-3 py-2 font-normal">
                  <span className="block font-semibold">{p.name}</span>
                  <span className="text-xs text-black/60">{p.sku}</span>
                </th>
                <td className="px-3 py-2">{paperLabel(p)}</td>
                <td className="px-3 py-2">{PACK_TYPE_LABELS[p.packType]}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatInt(packsPerMc(p))}</td>
                <td className="px-3 py-2 text-right font-semibold tabular-nums">{formatEuro(mcPrice(p))}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatEuro(p.shelfPrice)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatPercent(shelfMargin(p))}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatEuro(shelfProfitPerMc(p))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
