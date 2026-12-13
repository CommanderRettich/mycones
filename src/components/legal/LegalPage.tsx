import type { ReactNode } from "react";
import { LEGAL_UPDATED, OPERATOR } from "@/content/legal";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold">{title}</h1>
      <div className="mt-8 space-y-8 text-[15px] leading-7 text-[#333] [&_a]:text-cherry [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-2 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-ink">
        {children}
      </div>
      <p className="mt-12 text-sm text-black/60">Last updated: {LEGAL_UPDATED}</p>
    </article>
  );
}

export function OperatorAddress() {
  return (
    <address className="not-italic">
      {OPERATOR.name}
      <br />
      {OPERATOR.street}
      <br />
      {OPERATOR.postcode} {OPERATOR.city}
      <br />
      {OPERATOR.country}
    </address>
  );
}
