import Link from "next/link";
import { BULK_URL, CONTACT_EMAILS, TEST_MODE } from "@/lib/site";
import { ContactEmail } from "@/components/ui/ContactEmail";

const LINKS = [
  { href: BULK_URL, label: "Custom Cones" },
  { href: "https://mountainhigh.club", label: "Distributors" },
  { href: "https://cones.life", label: "Cones.life" },
] as const;

export function Footer() {
  return (
    <footer className="bg-ink px-4 py-10 text-[15px] text-[#bbb] sm:px-6">
      <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-6">
        <div>
          <p>MyCones is the distribution company for RAW®, Hybrid and The Original Cones®, part of Mountain High</p>
          <p>
            {CONTACT_EMAILS.map((e, i) => (
              <span key={e}>
                {i > 0 && " · "}
                <ContactEmail email={e} />
              </span>
            ))}
          </p>
          <p className="mt-3 text-sm">
            For adults 18+ only. <Link href="/price-list-request" className="underline underline-offset-4 hover:text-white">RAW and Hybrid price list</Link>
          </p>
          <p className="mt-3 text-sm">
            <Link href="/imprint" className="underline underline-offset-4 hover:text-white">Imprint</Link>
            {" · "}
            <Link href="/privacy" className="underline underline-offset-4 hover:text-white">Privacy policy</Link>
          </p>
        </div>
        <div className="flex flex-wrap gap-5">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} rel="noopener" className="text-blush underline hover:text-white">
              {l.label}
            </a>
          ))}
        </div>
      </div>
      {TEST_MODE && (
        <p className="mx-auto mt-8 max-w-[1240px] border-t border-white/10 pt-4 text-xs text-white/60">
          Test mode: orders and requests are checked but not sent.
        </p>
      )}
    </footer>
  );
}
