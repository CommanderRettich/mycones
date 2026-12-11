import Link from "next/link";
import { CONTACT_EMAILS, SISTER_SITES, TEST_MODE } from "@/lib/site";
import { ContactEmail } from "@/components/ui/ContactEmail";

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-display text-xl font-extrabold text-white">
            my<span className="text-cherry">cones</span>
          </p>
          <p className="mt-3 max-w-xs text-sm">
            Trade supply of The Original Cones, RAW and Hybrid for shops in Germany, Austria, Switzerland and
            Benelux. Sold by the mastercarton.
          </p>
          <p className="mt-3 text-sm">For adults 18+ only.</p>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Contact</h2>
          <ul className="mt-3 space-y-1 text-sm">
            {CONTACT_EMAILS.map((e) => (
              <li key={e}>
                <ContactEmail email={e} />
              </li>
            ))}
          </ul>
          <ul className="mt-4 space-y-1 text-sm">
            <li><Link href="/#configurator" className="hover:text-white">Configurator</Link></li>
            <li><Link href="/range" className="hover:text-white">Range</Link></li>
            <li><Link href="/price-list-request" className="hover:text-white">RAW and Hybrid price list</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Our sites</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {SISTER_SITES.map((s) => (
              <li key={s.href}>
                <a href={s.href} className="font-semibold text-white hover:text-cherry" rel="noopener">
                  {s.label}
                </a>
                <span className="block text-white/60">{s.purpose}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {TEST_MODE && (
        <p className="border-t border-white/10 px-4 py-3 text-center text-xs text-white/60">
          Test mode: orders and requests are checked but not sent.
        </p>
      )}
    </footer>
  );
}
