"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/useCart";
import { useHydrated } from "@/hooks/useHydrated";
import { productBySku } from "@/lib/price-list";
import { formatEuro, lineTotals } from "@/lib/pricing";
import { COUNTRIES, type OrderErrors } from "@/lib/checkout";
import { submitOrder } from "@/app/actions";
import { Field, inputClass } from "@/components/ui/Field";
import { TestModeNotice } from "@/components/ui/TestModeNotice";
import { track } from "@/lib/track";

const TEXT_FIELDS = [
  { name: "company", label: "Company", autoComplete: "organization", required: true },
  { name: "contactName", label: "Contact person", autoComplete: "name", required: true },
  { name: "email", label: "Email", autoComplete: "email", required: true, type: "email" },
  { name: "phone", label: "Phone", autoComplete: "tel", required: false, type: "tel" },
  { name: "street", label: "Street and number", autoComplete: "street-address", required: true },
  { name: "postcode", label: "Postcode", autoComplete: "postal-code", required: true },
  { name: "city", label: "City", autoComplete: "address-level2", required: true },
] as const;

export function CheckoutForm() {
  const hydrated = useHydrated();
  const { lines, clear } = useCart();
  const router = useRouter();
  const [errors, setErrors] = useState<OrderErrors>({});
  const [pending, startTransition] = useTransition();

  if (!hydrated) return <p className="mt-8 text-black/60">Loading…</p>;
  if (lines.length === 0) {
    return (
      <p className="mt-8">
        Your cart is empty. <Link href="/#configurator" className="font-semibold text-cherry underline">Open configurator</Link>
      </p>
    );
  }

  const total = lines.reduce((s, l) => {
    const p = productBySku(l.sku);
    return p ? s + Math.round(lineTotals(p, l.mc).price * 100) : s;
  }, 0) / 100;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "");
    const payload = {
      company: get("company"),
      contactName: get("contactName"),
      email: get("email"),
      phone: get("phone"),
      street: get("street"),
      postcode: get("postcode"),
      city: get("city"),
      country: get("country"),
      vatId: get("vatId"),
      notes: get("notes"),
      ageConfirmed: fd.get("ageConfirmed") === "on",
      lines,
    };
    startTransition(async () => {
      let res;
      try {
        res = await submitOrder(payload);
      } catch {
        setErrors({ lines: "Connection problem, nothing was sent. Your details are kept, please try again." });
        return;
      }
      if (!res.ok) {
        setErrors(res.errors);
        return;
      }
      track("order_request", { value: res.totalNet, mc: res.mc });
      clear();
      router.push(`/thank-you?type=order&ref=${encodeURIComponent(res.reference)}`);
    });
  }

  const err = (k: keyof OrderErrors) => errors[k];
  return (
    <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <TestModeNotice />
        <div className="grid gap-4 sm:grid-cols-2">
          {TEXT_FIELDS.map((f) => (
            <Field key={f.name} id={f.name} label={f.required ? f.label : `${f.label} (optional)`} error={err(f.name)}>
              <input
                id={f.name}
                name={f.name}
                type={"type" in f ? f.type : "text"}
                autoComplete={f.autoComplete}
                required={f.required}
                aria-invalid={Boolean(err(f.name))}
                aria-describedby={err(f.name) ? `${f.name}-error` : undefined}
                className={inputClass}
              />
            </Field>
          ))}
          <Field id="country" label="Country" error={err("country")}>
            <select id="country" name="country" required defaultValue="" aria-invalid={Boolean(err("country"))} className={inputClass}>
              <option value="" disabled>Choose…</option>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>{c.name}</option>
              ))}
            </select>
          </Field>
          <Field id="vatId" label="VAT ID" error={err("vatId")} hint="Format check only, e.g. NL123456789B01.">
            <input id="vatId" name="vatId" required autoComplete="off" aria-invalid={Boolean(err("vatId"))} aria-describedby={err("vatId") ? "vatId-error" : undefined} className={inputClass} />
          </Field>
        </div>
        <Field id="notes" label="Notes (optional)" error={err("notes")}>
          <textarea id="notes" name="notes" rows={3} maxLength={1000} className={inputClass} />
        </Field>
        <div>
          <label className="flex items-start gap-3">
            <input type="checkbox" name="ageConfirmed" className="mt-1 size-4 accent-cherry" aria-invalid={Boolean(err("ageConfirmed"))} />
            <span>I confirm that I am 18 or older and order for a registered business.</span>
          </label>
          {err("ageConfirmed") && <p className="mt-1 text-sm text-cherry" role="alert">{err("ageConfirmed")}</p>}
        </div>
        {err("lines") && <p className="rounded-lg bg-cherry-soft p-3 text-sm text-cherry" role="alert">{err("lines")}</p>}
      </div>
      <aside className="rounded-2xl bg-ink p-6 text-white lg:sticky lg:top-24 lg:self-start">
        <p className="text-sm text-white/70">{lines.length} article(s)</p>
        <p className="mt-1 flex justify-between text-lg font-bold"><span>Total, net</span><span className="tabular-nums">{formatEuro(total)}</span></p>
        <p className="mt-1 text-xs text-white/60">Prices are checked again on our side. Excl. VAT and shipping.</p>
        <button type="submit" disabled={pending} className="mt-6 w-full rounded-full bg-cherry px-5 py-3 font-semibold hover:bg-cherry-dark disabled:opacity-60">
          {pending ? "Sending…" : "Send order request"}
        </button>
        <Link href="/cart" className="mt-3 block text-center text-sm text-white/70 underline">Back to cart</Link>
      </aside>
    </form>
  );
}
