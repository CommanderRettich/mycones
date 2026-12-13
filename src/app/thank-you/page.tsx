import type { Metadata } from "next";
import Link from "next/link";
import { ContactEmail } from "@/components/ui/ContactEmail";
import { CONTACT_EMAILS, TEST_MODE } from "@/lib/site";

export const metadata: Metadata = { title: "Thank you · MyCones", robots: { index: false } };

export default async function ThankYouPage({ searchParams }: { searchParams: Promise<{ type?: string; ref?: string }> }) {
  const { type, ref } = await searchParams;
  const isOrder = type === "order";
  const reference = typeof ref === "string" && /^TEST-[A-Z]+-[A-Z0-9]+$/.test(ref) ? ref : null;
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <h1 className="text-3xl font-extrabold">{isOrder ? "Order request received" : "Request received"}</h1>
      {TEST_MODE ? (
        <p className="mt-4 rounded-lg border border-amber-400 bg-amber-50 p-3 text-amber-900">
          Test mode: the form was checked, nothing was sent.{reference && <> Reference: <code>{reference}</code></>}
        </p>
      ) : (
        <p className="mt-4 text-black/70">Our sales team will get back to you within one business day.</p>
      )}
      <p className="mt-6 text-black/70">Questions? Write to</p>
      <ul className="mt-2 space-y-1">
        {CONTACT_EMAILS.map((m) => (
          <li key={m}><ContactEmail email={m} /></li>
        ))}
      </ul>
      <Link href="/" className="mt-8 inline-block rounded-full bg-cherry px-5 py-3 font-semibold text-white hover:bg-cherry-dark">
        Back to the shop
      </Link>
    </div>
  );
}
