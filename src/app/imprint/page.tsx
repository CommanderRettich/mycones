import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, OperatorAddress } from "@/components/legal/LegalPage";
import { OPERATOR } from "@/content/legal";

export const metadata: Metadata = {
  title: "Imprint · MyCones",
  robots: { index: false, follow: true },
};

export default function ImprintPage() {
  return (
    <LegalPage title="Imprint">
      <section>
        <h2>Information pursuant to § 5 DDG</h2>
        <OperatorAddress />
      </section>

      <section>
        <h2>Represented by</h2>
        <p>{OPERATOR.managingDirector} (managing director)</p>
      </section>

      <section>
        <h2>Contact</h2>
        <p>
          Phone: {OPERATOR.phone}
          <br />
          Email: {OPERATOR.email}
        </p>
      </section>

      <section>
        <h2>Registration</h2>
        <p>
          Entered in the commercial register (Handelsregister)
          <br />
          Register court: {OPERATOR.registerCourt}
          <br />
          Register number: {OPERATOR.registerNumber}
        </p>
      </section>

      <section>
        <h2>VAT number</h2>
        <p>VAT identification number pursuant to § 27a UStG: {OPERATOR.vatId}</p>
      </section>

      <section>
        <h2>Responsible for the content pursuant to § 18(2) MStV</h2>
        <p>
          {OPERATOR.contentResponsible}, address as above.
        </p>
      </section>

      <section>
        <h2>Dispute resolution</h2>
        <p>
          The European Commission&apos;s online dispute resolution (ODR) platform was discontinued on 20 July 2025.
          This shop sells to business customers only. We are neither willing nor obliged to take part in dispute
          resolution proceedings before a consumer arbitration board.
        </p>
      </section>

      <section>
        <h2>Liability for content and links</h2>
        <p>
          We compile the content of these pages with care but cannot guarantee that it is complete, correct and up
          to date. Prices and availability are confirmed with each order. This website links to websites of third
          parties. We have no influence on their content and accept no responsibility for it; the respective
          provider is responsible. If we become aware of unlawful content on a linked page, we remove the link.
        </p>
      </section>

      <section>
        <h2>Copyright and trademarks</h2>
        <p>
          Texts and images on this website are protected by copyright. RAW®, Hybrid and The Original Cones® are
          trademarks of their respective owners and are used here to describe the products we distribute.
        </p>
      </section>

      <p>
        How we handle personal data is described in our <Link href="/privacy">privacy policy</Link>.
      </p>
    </LegalPage>
  );
}
