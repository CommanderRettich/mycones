import type { Metadata } from "next";
import { LegalPage, OperatorAddress } from "@/components/legal/LegalPage";
import { HOSTING, OPERATOR, SUPERVISORY_AUTHORITY } from "@/content/legal";

export const metadata: Metadata = {
  title: "Privacy policy · MyCones",
  robots: { index: false, follow: true },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy">
      <section>
        <h2>Controller</h2>
        <p>The controller under the General Data Protection Regulation (GDPR) is:</p>
        <OperatorAddress />
        <p className="mt-2">
          Phone: {OPERATOR.phone}
          <br />
          Email: {OPERATOR.email}
        </p>
      </section>

      <section>
        <h2>Overview</h2>
        <p>
          This website uses no cookies, no analytics and no advertising or tracking services. We process personal
          data only to deliver the website and to handle the requests you send us. The sections below describe each
          processing operation.
        </p>
      </section>

      <section>
        <h2>Hosting and server log files</h2>
        <p>
          This website is hosted by {HOSTING.name} ({HOSTING.country}). When you open a page, the hosting provider
          automatically processes data that your browser transmits: IP address, date and time of the request, the
          page requested, referrer URL, browser type and operating system. This is necessary to deliver the website
          and to keep it secure.
        </p>
        <p className="mt-2">
          Legal basis is Art. 6(1)(f) GDPR; our legitimate interest is a secure and reliable website. Data may be
          processed in the United States. {HOSTING.name} is certified under the EU-U.S. Data Privacy Framework, for
          which the European Commission has adopted an adequacy decision. Details are in the{" "}
          <a href={HOSTING.privacyUrl} rel="noopener">
            privacy policy of {HOSTING.name}
          </a>
          .
        </p>
      </section>

      <section>
        <h2>Fonts</h2>
        <p>
          The fonts on this website are delivered from our own server. Your browser does not connect to Google or any
          other font provider.
        </p>
      </section>

      <section>
        <h2>Storage in your browser</h2>
        <p>
          We store two entries in the local storage of your browser: your confirmation that you are 18 or older, and
          the contents of your cart. Both stay on your device and are not sent to us until you submit an order. They
          are strictly necessary for the functions you request. You can delete them at any time in your browser
          settings.
        </p>
      </section>

      <section>
        <h2>Order and price-list requests</h2>
        <p>
          When you send an order request, we process the data you enter: company name, contact person, email
          address, phone number, address, country, VAT identification number, notes and the products ordered. For a
          price-list request we process company name, contact person, email address, country, the brand you chose and
          your message.
        </p>
        <p className="mt-2">
          We use this data to answer your request, to prepare a contract and to carry it out. If you yourself are our
          contract partner (for example as a sole trader), the legal basis is Art. 6(1)(b) GDPR. If you act for a
          company, the legal basis is Art. 6(1)(f) GDPR; our legitimate interest is handling requests and contracts
          with the company you work for. Where we have to keep order and invoice data under tax and commercial law,
          the legal basis is Art. 6(1)(c) GDPR.
        </p>
      </section>

      <section>
        <h2>Contact by email</h2>
        <p>
          If you write to us by email, we process your email address, your name and the content of your message to
          answer you. Legal basis is Art. 6(1)(b) GDPR where you yourself are our contract partner, otherwise Art.
          6(1)(f) GDPR; our legitimate interest is answering enquiries and handling business relations.
        </p>
      </section>

      <section>
        <h2>Storage period</h2>
        <p>
          We delete personal data as soon as it is no longer needed for the purpose it was collected for. Data we
          must keep by law, such as invoices, is kept for the statutory retention period and then deleted.
        </p>
      </section>

      <section>
        <h2>Your rights</h2>
        <p>
          You have the right to access your data (Art. 15 GDPR), to rectification (Art. 16), to erasure (Art. 17), to
          restriction of processing (Art. 18) and to data portability (Art. 20). To exercise these rights, contact us
          at the address above.
        </p>
        <p className="mt-2">
          <strong>Right to object (Art. 21 GDPR):</strong> where we process data on the basis of Art. 6(1)(f) GDPR,
          you may object at any time on grounds relating to your particular situation. We then stop processing unless
          we can demonstrate compelling legitimate grounds.
        </p>
      </section>

      <section>
        <h2>Right to lodge a complaint</h2>
        <p>You have the right to lodge a complaint with a supervisory authority (Art. 77 GDPR). Ours is:</p>
        <address className="not-italic">
          {SUPERVISORY_AUTHORITY.name}
          {SUPERVISORY_AUTHORITY.address.map((line) => (
            <span key={line}>
              <br />
              {line}
            </span>
          ))}
          <br />
          <a href={SUPERVISORY_AUTHORITY.url} rel="noopener">
            {SUPERVISORY_AUTHORITY.url.replace("https://", "")}
          </a>
        </address>
      </section>
    </LegalPage>
  );
}
